const { getDatabaseStatus } = require('../config/db');
const env = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

/**
 * GET /api/health
 * Returns server health, uptime, environment mode, and MongoDB connection status.
 */
const getHealthStatus = asyncHandler(async (_req, res) => {
  const database = getDatabaseStatus();
  const isHealthy = database.status !== 'disconnected' || !env.mongodbUri;
  const httpStatus = isHealthy ? 200 : 503;

  const data = {
    service: 'CleanConnect Backend API',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database,
  };

  if (httpStatus === 503) {
    return res.status(503).json({
      success: false,
      message: 'Service running, but database connection is unavailable.',
      data,
    });
  }

  return sendSuccess(res, 200, 'CleanConnect API is running.', data);
});

module.exports = {
  getHealthStatus,
};
