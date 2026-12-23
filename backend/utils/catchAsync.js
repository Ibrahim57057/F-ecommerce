/**
 * Wraps an async route handler so rejected promises are forwarded to the
 * global error-handling middleware instead of crashing the process.
 */
export default (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};
