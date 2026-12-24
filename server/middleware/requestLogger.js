/**
 * Lightweight request logger printing method, path, status code, and duration.
 * Never logs request bodies, headers, cookies, or credentials.
 */
function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} (${duration}ms)`);
  });
  next();
}

module.exports = requestLogger;
