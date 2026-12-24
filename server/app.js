const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const apiRoutes = require('./routes');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');

const app = express();

// Hide framework signature header
app.disable('x-powered-by');

// Configure CORS with an explicit origin allowlist from environment variables
const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser clients (curl, Postman, health checks) with no Origin header
    if (!origin) return callback(null, true);
    if (env.clientOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new ApiError(403, `CORS policy blocked origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));

// Parse JSON and URL-encoded bodies with safe payload size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Minimal HTTP request logging
app.use(requestLogger);

// Root welcome endpoint
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'CleanConnect Backend API. Visit GET /api/health for service status.',
  });
});

// Mount all /api routes
app.use('/api', apiRoutes);

// 404 & centralized error handling (must be registered last)
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
