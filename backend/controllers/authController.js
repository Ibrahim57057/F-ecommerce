import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import User from '../models/userModel.js';
import RefreshToken from '../models/refreshTokenModel.js';
import TokenBlacklist from '../models/tokenBlacklistModel.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import {
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendEmailVerificationEmail,
} from '../utils/email.js';

/* ------------------------------------------------------------------ */
/*  Token helpers                                                      */
/* ------------------------------------------------------------------ */

const signAccessToken = (userId) =>
  jwt.sign(
    { id: userId, jti: crypto.randomUUID(), type: 'access' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' },
  );

// short-lived token used only to complete the 2FA step
const signTwoFactorToken = (userId) =>
  jwt.sign({ id: userId, purpose: '2fa' }, process.env.JWT_SECRET, {
    expiresIn: '5m',
  });

const createRefreshToken = async (userId) => {
  const raw = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(
    Date.now() +
      Number(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || 30) * 24 * 60 * 60 * 1000,
  );
  await RefreshToken.create({
    user: userId,
    tokenHash: RefreshToken.hash(raw),
    expiresAt,
  });
  return { raw, expiresAt };
};

const isProd = () => process.env.NODE_ENV === 'production';

const cookieBase = {
  httpOnly: true,
  secure: isProd(),
  sameSite: 'lax',
};

const setAuthCookies = (res, accessToken, refreshToken, refreshExpires) => {
  res.cookie('access_token', accessToken, {
    ...cookieBase,
    maxAge: 15 * 60 * 1000, // matches JWT_ACCESS_EXPIRES_IN
  });
  res.cookie('refresh_token', refreshToken, {
    ...cookieBase,
    path: '/api/v1/auth', // only sent to auth endpoints
    maxAge: refreshExpires.getTime() - Date.now(),
  });
  // readable hint so the SPA knows a session *might* exist without
  // firing doomed /auth/me + /auth/refresh calls for guests
  res.cookie('has_session', '1', {
    httpOnly: false,
    secure: isProd(),
    sameSite: 'lax',
    path: '/',
  });
};

const clearAuthCookies = (res) => {
  res.clearCookie('access_token', { ...cookieBase, path: '/' });
  res.clearCookie('refresh_token', { ...cookieBase, path: '/api/v1/auth' });
  res.clearCookie('has_session', { ...cookieBase, httpOnly: false, path: '/' });
};

/** Issues access+refresh cookies and responds with the user (secrets stripped). */
const sendAuthSession = async (user, statusCode, res) => {
  const accessToken = signAccessToken(user._id);
  const { raw: refreshRaw, expiresAt } = await createRefreshToken(user._id);
  setAuthCookies(res, accessToken, refreshRaw, expiresAt);

  // never serialize credential/secret fields, even if they were
  // explicitly .select()'d for verification earlier in the request
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;
  delete safeUser.totpSecret;
  delete safeUser.passwordResetToken;
  delete safeUser.emailConfirmToken;
  delete safeUser.passwordChangedAt;
  delete safeUser.lockUntil;
  delete safeUser.failedLoginAttempts;
  delete safeUser.cart;
  delete safeUser.wishlist;

  // accessToken is also returned for non-browser clients (Postman, mobile).
  // Browsers ignore it — the httpOnly cookie is the session there.
  res.status(statusCode).json({
    status: 'success',
    data: { user: safeUser, token: accessToken },
  });
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:5173';

/* ------------------------------------------------------------------ */
/*  Auth                                                               */
/* ------------------------------------------------------------------ */

export const signup = catchAsync(async (req, res, next) => {
  const { name, email, password, passwordConfirm, phone } = req.body;

  if (password !== passwordConfirm) {
    return next(new AppError('Passwords do not match', 400));
  }

  const existing = await User.findOne({ email }).select('_id');
  if (existing) {
    return next(new AppError('An account with this email already exists', 409));
  }

  const user = await User.create({ name, email, password, phone });

  // verification + welcome emails — fire and forget
  const confirmToken = user.createEmailConfirmToken();
  await user.save({ validateBeforeSave: false });
  sendEmailVerificationEmail(
    user.email,
    `${frontendUrl()}/verify-email?token=${confirmToken}`,
  ).catch((err) => console.error('Verification email failed:', err.message));
  sendWelcomeEmail(user.email, user.name).catch((err) =>
    console.error('Welcome email failed:', err.message),
  );

  await sendAuthSession(user, 201, res);
});

// precomputed hash so unknown-email logins still pay the bcrypt cost —
// without it, response timing reveals which emails are registered
let dummyHash;
const getDummyHash = () =>
  (dummyHash ??= bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), 12));

export const login = catchAsync(async (req, res, next) => {
  const { email, password, code } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  const user = await User.findOne({ email }).select(
    '+password +lockUntil +totpSecret',
  );

  // uniform error — never reveal which part failed
  const invalid = () =>
    next(new AppError('Incorrect email or password', 401));

  if (!user) {
    await bcrypt.compare(password, getDummyHash()); // burn equivalent time
    return invalid();
  }

  // brute-force lockout
  if (user.isLocked()) {
    return next(
      new AppError(
        'Too many failed attempts — account locked for 15 minutes',
        429,
      ),
    );
  }

  if (!(await user.correctPassword(password, user.password))) {
    await user.registerFailedLogin();
    return invalid();
  }

  await user.resetFailedLogins();

  // 2FA enabled → require the TOTP code before issuing a session
  if (user.totpEnabled) {
    if (!code) {
      return res.status(200).json({
        status: 'success',
        requires2FA: true,
        twoFactorToken: signTwoFactorToken(user._id),
      });
    }
    if (!user.verifyTotp(code)) {
      return next(new AppError('Invalid authentication code', 401));
    }
  }

  await sendAuthSession(user, 200, res);
});

/** Completes login for 2FA users (also reachable via login with `code`). */
export const verifyTwoFactor = catchAsync(async (req, res, next) => {
  const { twoFactorToken, code } = req.body;
  if (!twoFactorToken || !code) {
    return next(new AppError('Two-factor token and code are required', 400));
  }

  let decoded;
  try {
    decoded = jwt.verify(twoFactorToken, process.env.JWT_SECRET);
  } catch {
    return next(new AppError('Invalid or expired two-factor token', 401));
  }
  if (decoded.purpose !== '2fa') {
    return next(new AppError('Invalid two-factor token', 401));
  }

  const user = await User.findById(decoded.id).select('+totpSecret');
  if (!user?.totpEnabled || !user.verifyTotp(code)) {
    return next(new AppError('Invalid authentication code', 401));
  }

  await sendAuthSession(user, 200, res);
});

/** Rotates the refresh token and issues a fresh access token. */
export const refresh = catchAsync(async (req, res, next) => {
  const raw = req.cookies?.refresh_token;
  if (!raw) return next(new AppError('No refresh token', 401));

  const doc = await RefreshToken.findOne({
    tokenHash: RefreshToken.hash(raw),
    expiresAt: { $gt: new Date() },
  });

  if (!doc) return next(new AppError('Refresh token is invalid or expired', 401));

  const user = await User.findById(doc.user);
  if (!user) return next(new AppError('User no longer exists', 401));

  // rotate: old token dies, new pair issued
  await RefreshToken.findByIdAndDelete(doc._id);
  const accessToken = signAccessToken(user._id);
  const { raw: newRaw, expiresAt } = await createRefreshToken(user._id);
  setAuthCookies(res, accessToken, newRaw, expiresAt);

  res.status(200).json({ status: 'success' });
});

export const logout = catchAsync(async (req, res, next) => {
  // blacklist the access token's jti until its natural expiry
  if (req.tokenPayload?.jti) {
    const expMs = (req.tokenPayload.exp ?? 0) * 1000;
    await TokenBlacklist.findOneAndUpdate(
      { jti: req.tokenPayload.jti },
      {
        jti: req.tokenPayload.jti,
        user: req.user._id,
        expiresAt: new Date(expMs),
      },
      { upsert: true },
    );
  }

  // kill every refresh token for this user? No — only this session's.
  const raw = req.cookies?.refresh_token;
  if (raw) {
    await RefreshToken.findOneAndDelete({ tokenHash: RefreshToken.hash(raw) });
  }

  clearAuthCookies(res);
  res.status(200).json({ status: 'success', message: 'Logged out' });
});

export const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({ status: 'success', data: { user } });
});

/** Update editable profile fields (name, phone). */
export const updateMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  if (!user) return next(new AppError('User no longer exists', 401));

  const { name, phone } = req.body;
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone; // setter normalizes to digits
  await user.save();

  res.status(200).json({ status: 'success', data: { user } });
});

/** Upload/replace the profile photo (multipart field: `photo`). */
export const updatePhoto = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please choose an image file', 400));
  }

  const user = await User.findById(req.user._id);
  if (!user) return next(new AppError('User no longer exists', 401));

  // normalize every upload: auto-rotate, center-crop to a square,
  // cap at 512×512 and re-encode as WebP — keeps avatars small
  const avatarDir = path.join(__dirname, '..', 'public', 'uploads', 'avatars');
  const outName = `${req.user._id}-${crypto.randomBytes(6).toString('hex')}.webp`;
  const outPath = path.join(avatarDir, outName);

  try {
    await sharp(req.file.path)
      .rotate() // honor EXIF orientation before cropping
      .resize(512, 512, { fit: 'cover', position: 'centre' })
      .webp({ quality: 85 })
      .toFile(outPath);
  } catch {
    await fs.unlink(req.file.path).catch(() => {});
    return next(new AppError('Could not process that image — try another file', 400));
  }
  await fs.unlink(req.file.path).catch(() => {}); // drop the raw upload

  const previous = user.photo;
  user.photo = `/uploads/avatars/${outName}`;
  await user.save();

  // best-effort cleanup of the replaced avatar — never block the response
  if (previous?.startsWith('/uploads/avatars/')) {
    fs.unlink(path.join(__dirname, '..', 'public', previous))
      .catch(() => {});
  }

  res.status(200).json({ status: 'success', data: { user } });
});

/** Re-authentication before a high-value action (password change). */
export const updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.correctPassword(currentPassword, user.password))) {
    return next(new AppError('Your current password is incorrect', 401));
  }

  user.password = newPassword;
  await user.save(); // pre-save hook sets passwordChangedAt → kills all JWTs

  // also revoke all refresh tokens — every device must log in again
  await RefreshToken.deleteMany({ user: user._id });

  clearAuthCookies(res);
  res.status(200).json({
    status: 'success',
    message: 'Password updated — please sign in again',
  });
});

/* ---------------- email verification ---------------- */

export const verifyEmail = catchAsync(async (req, res, next) => {
  const hashed = crypto
    .createHash('sha256')
    .update(req.body.token)
    .digest('hex');

  const user = await User.findOne({
    emailConfirmToken: hashed,
    emailConfirmExpires: { $gt: Date.now() },
  }).select('+emailConfirmToken +emailConfirmExpires');

  if (!user) {
    return next(new AppError('Verification link is invalid or has expired', 400));
  }

  user.emailVerified = true;
  user.emailConfirmToken = undefined;
  user.emailConfirmExpires = undefined;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ status: 'success', message: 'Email verified — welcome!' });
});

export const resendVerification = catchAsync(async (req, res, next) => {
  if (req.user.emailVerified) {
    return res.status(200).json({ status: 'success', message: 'Email already verified' });
  }

  const token = req.user.createEmailConfirmToken();
  await req.user.save({ validateBeforeSave: false });

  sendEmailVerificationEmail(
    req.user.email,
    `${frontendUrl()}/verify-email?token=${token}`,
  ).catch((err) => console.error('Verification email failed:', err.message));

  res.status(200).json({ status: 'success', message: 'Verification email sent' });
});

/* ---------------- password reset ---------------- */

export const forgotPassword = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email }).select(
    '+passwordResetToken +passwordResetExpires',
  );

  if (!user) {
    return res.status(200).json({
      status: 'success',
      message: 'If that email exists, a reset link is on its way.',
    });
  }

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${frontendUrl()}/reset-password?token=${rawToken}`;
  await sendPasswordResetEmail(user.email, resetUrl);

  // kill any active sessions for safety
  await RefreshToken.deleteMany({ user: user._id });

  res.status(200).json({
    status: 'success',
    message: 'If that email exists, a reset link is on its way.',
    ...(process.env.NODE_ENV !== 'production' && { devResetUrl: resetUrl }),
  });
});

export const resetPassword = catchAsync(async (req, res, next) => {
  const { token, password, passwordConfirm } = req.body;

  if (password !== passwordConfirm) {
    return next(new AppError('Passwords do not match', 400));
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires +password');

  if (!user) {
    return next(new AppError('Reset link is invalid or has expired', 400));
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save(); // pre-save sets passwordChangedAt → all JWTs die
  await RefreshToken.deleteMany({ user: user._id });

  res.status(200).json({
    status: 'success',
    message: 'Password updated — you can now sign in.',
  });
});

/* ---------------- two-factor auth (TOTP) ---------------- */

export const setup2FA = catchAsync(async (req, res, next) => {
  if (req.user.totpEnabled) {
    return next(new AppError('Two-factor authentication is already enabled', 400));
  }

  const secret = authenticator.generateSecret();
  req.user.totpSecret = secret;
  await req.user.save({ validateBeforeSave: false });

  const otpauth = authenticator.keyuri(
    req.user.email,
    'Furniro',
    secret,
  );
  const qrDataUrl = await QRCode.toDataURL(otpauth);

  res.status(200).json({
    status: 'success',
    data: { secret, otpauth, qrDataUrl },
  });
});

export const enable2FA = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id).select('+totpSecret');
  if (!user.totpSecret) {
    return next(new AppError('Run setup first', 400));
  }
  if (!user.verifyTotp(req.body.code)) {
    return next(new AppError('Invalid authentication code', 401));
  }

  user.totpEnabled = true;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({ status: 'success', message: 'Two-factor authentication enabled' });
});

export const disable2FA = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id).select('+password +totpSecret');

  // re-authentication required — password confirms it's really you
  if (!(await user.correctPassword(req.body.password, user.password))) {
    return next(new AppError('Password is incorrect', 401));
  }

  user.totpEnabled = false;
  user.totpSecret = undefined;
  await user.save();

  res.status(200).json({ status: 'success', message: 'Two-factor authentication disabled' });
});
