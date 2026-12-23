/**
 * Operational error we throw on purpose (bad input, not found, forbidden…).
 * Anything else is treated as a programming error and hidden from the client.
 */
export default class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}
