import { Router } from 'express';
import { body } from 'express-validator';
import * as contact from '../controllers/contactController.js';
import validate from '../middleware/validate.js';

const router = Router();

router.post(
  '/contact',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 80 }),
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('subject').trim().notEmpty().withMessage('Subject is required').isLength({ max: 140 }),
    body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 2000 }),
    validate,
  ],
  contact.sendMessage,
);

router.post(
  '/newsletter',
  [
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    validate,
  ],
  contact.subscribe,
);

export default router;
