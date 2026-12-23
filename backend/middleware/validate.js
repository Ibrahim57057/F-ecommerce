import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Runs after an express-validator chain — collects errors and throws a
 * single 400 AppError listing every problem.
 */
export default (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((e) => e.msg)
      .join('. ');
    return next(new AppError(message, 400));
  }
  next();
};
