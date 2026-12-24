const env = require('../config/env');
const ApiError = require('../utils/ApiError');

/**
 * 404 handler for any unknown route.
 */
function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized error-handling middleware.
 * Maps common Express, JSON parsing, CORS, and Mongoose errors to proper HTTP status codes
 * and returns clean JSON without exposing stack traces in production.
 */
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload in request body.';
  }

  // Mongoose invalid ObjectId / type cast
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field "${err.path}".`;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed.';
    details = Object.values(err.errors).map((e) => e.message);
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateFields = Object.keys(err.keyPattern || {});
    message = duplicateFields.length
      ? `Duplicate value for field: ${duplicateFields.join(', ')}.`
      : 'A record with this value already exists.';
  }

  // JWT verification errors (safety net)
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired. Please log in again.';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }

  // Hide unexpected internal error details in production
  if (statusCode === 500 && env.isProduction) {
    message = 'An unexpected server error occurred.';
  }

  if (statusCode >= 500) {
    console.error(`[Error] ${err.name || 'Error'}: ${err.message}`);
  }

  const response = {
    success: false,
    message,
  };

  if (details) {
    response.details = details;
  }

  if (!env.isProduction && err.stack && statusCode >= 500) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
