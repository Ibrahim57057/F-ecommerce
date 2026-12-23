import rateLimit from 'express-rate-limit';

const tooMany = (message) => ({
  status: 'fail',
  message,
});

/** General API ceiling — 300 requests / 15 min per IP. */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Too many requests — please try again later.'),
});

/** General auth brute-force protection — 20 attempts / 15 min per IP. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Too many login attempts — try again in 15 minutes.'),
});

/** Password-reset/email endpoints — 5 requests / hour per IP. */
export const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Too many reset requests — try again later.'),
});

/** Refresh-token rotation endpoint — generous but bounded. */
export const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Too many refresh attempts — try again later.'),
});
