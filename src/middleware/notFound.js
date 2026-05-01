/**
 * 404 Not Found middleware.
 * Catches requests that don't match any route and forwards a 404 error.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found — ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = notFound;
