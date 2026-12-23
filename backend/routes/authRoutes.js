import { Router } from 'express';
import { body } from 'express-validator';
import * as auth from '../controllers/authController.js';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { avatarUpload } from '../middleware/uploadAvatar.js';
import {
  authLimiter,
  resetLimiter,
  refreshLimiter,
} from '../middleware/limiters.js';

const router = Router();

const strongPassword = (field) =>
  body(field)
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^[A-Z]/)
    .withMessage('Password must start with a capital letter')
    .matches(/[^A-Za-z0-9\s]/)
    .withMessage('Password must contain a special character (e.g. @ # $)');

const passwordRules = [
  strongPassword('password'),
  body('passwordConfirm').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
];

const phoneRule = body('phone')
  .optional({ values: 'falsy' })
  .custom((value) => {
    const digits = String(value).replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      throw new Error('Enter a valid phone number (7–15 digits)');
    }
    return true;
  });

// CSRF token endpoint — GET, not affected by double-submit protection
router.get('/csrf-token', (req, res) => {
  res.status(200).json({ status: 'success', csrfToken: res.locals.csrfToken });
});

router.post(
  '/signup',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    ...passwordRules,
    phoneRule,
    validate,
  ],
  auth.signup,
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate,
  ],
  auth.login,
);

router.post(
  '/login/2fa',
  authLimiter,
  [
    body('twoFactorToken').notEmpty().withMessage('Two-factor token is required'),
    body('code').isLength({ min: 6, max: 6 }).withMessage('Enter the 6-digit code'),
    validate,
  ],
  auth.verifyTwoFactor,
);

router.post('/refresh', refreshLimiter, auth.refresh);
router.post('/logout', protect, auth.logout);
router.get('/me', protect, auth.getMe);
router.patch(
  '/me',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    phoneRule,
    validate,
  ],
  auth.updateMe,
);

router.patch('/me/photo', protect, avatarUpload, auth.updatePhoto);

router.patch(
  '/password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    strongPassword('newPassword'),
    validate,
  ],
  auth.updatePassword,
);

router.post(
  '/verify-email',
  [body('token').notEmpty().withMessage('Token is required'), validate],
  auth.verifyEmail,
);
router.post('/resend-verification', protect, auth.resendVerification);

router.post(
  '/forgot-password',
  resetLimiter,
  [body('email').isEmail().withMessage('Valid email is required'), validate],
  auth.forgotPassword,
);
router.post(
  '/reset-password',
  resetLimiter,
  [...passwordRules, validate],
  auth.resetPassword,
);

// two-factor auth management — requires an authenticated session
router.post('/2fa/setup', protect, auth.setup2FA);
router.post(
  '/2fa/enable',
  protect,
  [body('code').isLength({ min: 6, max: 6 }).withMessage('Enter the 6-digit code'), validate],
  auth.enable2FA,
);
router.post(
  '/2fa/disable',
  protect,
  [body('password').notEmpty().withMessage('Password is required to disable 2FA'), validate],
  auth.disable2FA,
);

export default router;
