const crypto = require('crypto');
const path = require('path');
const dotenv = require('dotenv');

// Load variables from server/.env regardless of the working directory used to start Node
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DEFAULT_ORIGINS = ['http://localhost:3000', 'http://localhost:5173'];

const parsedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

// Read JWT_SECRET from environment; in non-production fall back to a per-process random secret
const configuredJwtSecret = (process.env.JWT_SECRET || '').trim();
if (isProduction && configuredJwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set in the environment and be at least 32 characters in production.');
}
if (!configuredJwtSecret) {
  console.warn(
    '[Security] JWT_SECRET is not set in server/.env. Using a temporary in-memory secret for this session.'
  );
}
const jwtSecret = configuredJwtSecret || crypto.randomBytes(32).toString('hex');

const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  clientOrigins: parsedOrigins.length > 0 ? parsedOrigins : DEFAULT_ORIGINS,
  isProduction,
  jwtSecret,
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '1d').trim(),
  jwtIssuer: 'cleanconnect-api',
  jwtAudience: 'cleanconnect-client',
  bcryptSaltRounds: 12,
  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  },
};

module.exports = env;
