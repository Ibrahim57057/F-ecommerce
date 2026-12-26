import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { authenticator } from 'otplib';
import { normalizePhone } from '../utils/phone.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please tell us your name'],
      trim: true,
      maxlength: [60, 'Name can be at most 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // never returned in queries unless explicitly asked
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    // stored as digits only (country code included when given) —
    // checkout validates against this regardless of input format
    phone: {
      type: String,
      trim: true,
      set: (v) => normalizePhone(v),
    },
    photo: String,

    /* ---------- persisted shopping data ---------- */
    // cart items reference products by their slug id (not ObjectId) so they
    // survive product reseeds; frontend resolves them against the catalog
    cart: [
      {
        product: { type: String, required: true },
        qty: { type: Number, required: true, min: 1, max: 99 },
        color: { type: String, default: '' },
        size: { type: String, default: '' },
        _id: false,
      },
    ],
    wishlist: [{ type: String }],

    /* ---------- account security ---------- */
    emailVerified: { type: Boolean, default: false },
    emailConfirmToken: { type: String, select: false },
    emailConfirmExpires: { type: Date, select: false },

    // JWTs issued before this timestamp are rejected (password change/logout-all)
    passwordChangedAt: { type: Date, select: false },

    // brute-force lockout
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },

    // TOTP two-factor auth
    totpSecret: { type: String, select: false },
    totpEnabled: { type: Boolean, default: false },

    // password reset — only the SHA-256 hash is stored, never the raw token
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true },
);

/* ---------- instance methods ---------- */

userSchema.methods.correctPassword = async function (candidate, userPassword) {
  return bcrypt.compare(candidate, userPassword);
};

/** true while the account is temporarily locked after failed logins */
userSchema.methods.isLocked = function () {
  return this.lockUntil && this.lockUntil > Date.now();
};

userSchema.methods.registerFailedLogin = async function () {
  const updates = { $inc: { failedLoginAttempts: 1 } };
  const user = await this.constructor
    .findByIdAndUpdate(this._id, updates, { new: true })
    .select('+lockUntil +failedLoginAttempts');

  if (user.failedLoginAttempts >= 5) {
    await this.constructor.findByIdAndUpdate(this._id, {
      lockUntil: Date.now() + 15 * 60 * 1000, // 15 minute lockout
      failedLoginAttempts: 0,
    });
  }
};

userSchema.methods.resetFailedLogins = async function () {
  await this.constructor.findByIdAndUpdate(this._id, {
    failedLoginAttempts: 0,
    lockUntil: undefined,
  });
};

const sha256 = (token) => crypto.createHash('sha256').update(token).digest('hex');

/**
 * Generates a one-time token (raw returned, SHA-256 hash persisted).
 * Used for both email confirmation and password reset — `field` selects
 * which pair of schema fields stores the hash/expiry.
 */
userSchema.methods.createOneTimeToken = function (field) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashField = `${field}Token`;
  const expiresField = `${field}Expires`;

  this[hashField] = sha256(rawToken);
  this[expiresField] = Date.now() + 10 * 60 * 1000; // 10 minutes

  return rawToken;
};

userSchema.methods.createPasswordResetToken = function () {
  return this.createOneTimeToken('passwordReset');
};

userSchema.methods.createEmailConfirmToken = function () {
  return this.createOneTimeToken('emailConfirm');
};

userSchema.methods.verifyTotp = function (code) {
  return authenticator.check(code, this.totpSecret);
};

/* ---------- document middleware ---------- */

userSchema.pre('save', async function () {
  // only hash when the password was actually modified
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
  // invalidate every JWT issued before this moment
  this.passwordChangedAt = Date.now() - 1000;
  this.failedLoginAttempts = 0;
  this.lockUntil = undefined;
});

export default mongoose.model('User', userSchema);
