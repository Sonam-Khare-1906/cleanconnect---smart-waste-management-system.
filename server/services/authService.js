const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { User } = require('../models');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const {
  MOBILE_REGEX,
  normalizeMobile,
  formatUserProfile,
  signAccessToken,
} = require('../utils/authHelpers');

// Cached dummy bcrypt hash so invalid-user login attempts still spend bcrypt verification time
let cachedDummyHash = null;
async function getDummyHash() {
  if (!cachedDummyHash) {
    cachedDummyHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), env.bcryptSaltRounds);
  }
  return cachedDummyHash;
}

/**
 * Validates and registers a new public Citizen account.
 * Public callers are strictly prevented from choosing non-citizen roles.
 */
async function registerCitizen(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  // Block any attempt to self-assign authority, staff, ngo, or admin roles
  if (payload.role !== undefined && payload.role !== 'citizen') {
    throw new ApiError(403, 'Public registration is restricted to citizen accounts only.');
  }

  const errors = [];
  const rawName = payload.name;
  const rawMobile = payload.mobile;
  const rawPassword = payload.password;
  const rawConfirmPassword = payload.confirmPassword;

  if (typeof rawName !== 'string' || rawName.trim().length < 2 || rawName.trim().length > 100) {
    errors.push('Name is required and must be between 2 and 100 characters.');
  }

  const mobile = normalizeMobile(rawMobile);
  if (typeof rawMobile !== 'string' || !MOBILE_REGEX.test(mobile)) {
    errors.push('Mobile number is required and must contain 10 to 15 digits (optional leading +).');
  }

  if (typeof rawPassword !== 'string') {
    errors.push('Password is required.');
  } else {
    if (rawPassword.length < 8) {
      errors.push('Password must be at least 8 characters long.');
    }
    if (Buffer.byteLength(rawPassword, 'utf8') > 72) {
      errors.push('Password cannot exceed 72 bytes.');
    }
  }

  if (rawConfirmPassword !== undefined && rawConfirmPassword !== rawPassword) {
    errors.push('Password and confirmPassword do not match.');
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed.', errors);
  }

  const name = rawName.trim();

  // Check duplicate mobile number before inserting (also enforced by MongoDB unique index)
  const existingUser = await User.findOne({ mobile }).select('_id').lean();
  if (existingUser) {
    throw new ApiError(409, 'An account with this mobile number already exists.');
  }

  const passwordHash = await bcrypt.hash(rawPassword, env.bcryptSaltRounds);

  // Explicitly construct the document — never spread raw request payloads into User.create
  const user = await User.create({
    name,
    mobile,
    passwordHash,
    role: 'citizen',
    isActive: true,
  });

  const token = signAccessToken(user);

  return {
    user: formatUserProfile(user),
    token,
    tokenType: 'Bearer',
    expiresIn: env.jwtExpiresIn,
  };
}

/**
 * Authenticates a user with mobile number and password and returns a JWT access token.
 */
async function loginUser(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const rawMobile = payload.mobile;
  const rawPassword = payload.password;

  if (typeof rawMobile !== 'string' || typeof rawPassword !== 'string') {
    throw new ApiError(400, 'Mobile number and password are required.');
  }

  const mobile = normalizeMobile(rawMobile);
  if (!MOBILE_REGEX.test(mobile) || rawPassword.length === 0) {
    throw new ApiError(400, 'Please provide a valid mobile number and password.');
  }

  // Reject oversized passwords cleanly before bcrypt compare
  if (Buffer.byteLength(rawPassword, 'utf8') > 72) {
    throw new ApiError(401, 'Invalid mobile number or password.');
  }

  // Explicitly select passwordHash because it has select: false on the schema
  const user = await User.findOne({ mobile }).select('+passwordHash');

  const hashToCompare = user ? user.passwordHash : await getDummyHash();
  const isPasswordValid = await bcrypt.compare(rawPassword, hashToCompare);

  if (!user || !isPasswordValid) {
    throw new ApiError(401, 'Invalid mobile number or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  const token = signAccessToken(user);

  return {
    user: formatUserProfile(user),
    token,
    tokenType: 'Bearer',
    expiresIn: env.jwtExpiresIn,
  };
}

/**
 * Returns the authenticated user's safe profile.
 */
function getCurrentUserProfile(user) {
  if (!user) {
    throw new ApiError(401, 'Authentication required.');
  }
  return {
    user: formatUserProfile(user),
  };
}

module.exports = {
  registerCitizen,
  loginUser,
  getCurrentUserProfile,
};
