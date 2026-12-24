/**
 * Wraps async Express route handlers so rejected promises pass straight
 * into the centralized error-handling middleware without repetitive try/catch blocks.
 */
function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
