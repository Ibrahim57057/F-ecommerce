import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import TokenBlacklist from '../models/tokenBlacklistModel.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

/** Extracts the JWT from the httpOnly cookie or the Authorization header. */
const extractToken = (req) => {
  if (req.cookies?.access_token) return req.cookies.access_token;

  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);

  return null;
};

/**
 * Verifies the JWT and attaches req.user + req.tokenPayload.
 * Rejects tokens that were blacklisted (logout) or issued before the
 * user's last password change.
 */
export const protect = catchAsync(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next(new AppError('Please log in to access this resource', 401));

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new AppError('Invalid or expired token', 401));
  }

  if (decoded.purpose === '2fa' || decoded.type !== 'access') {
    return next(new AppError('Invalid token', 401));
  }

  // revoked on logout?
  if (decoded.jti && (await TokenBlacklist.exists({ jti: decoded.jti }))) {
    return next(new AppError('Token has been revoked', 401));
  }

  // passwordChangedAt is select:false → opt in explicitly
  const user = await User.findById(decoded.id).select('+passwordChangedAt');
  if (!user) return next(new AppError('User no longer exists', 401));

  // JWT issued before the last password change is dead
  if (
    user.passwordChangedAt &&
    decoded.iat * 1000 < new Date(user.passwordChangedAt).getTime()
  ) {
    return next(new AppError('Password changed — please log in again', 401));
  }

  req.user = user;
  req.tokenPayload = decoded;
  next();
});

/** Role-based authorization — must run after `protect`. */
export const restrictTo = (...roles) =>
  catchAsync(async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403),
      );
    }
    next();
  });
