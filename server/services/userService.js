
const bcrypt = require('bcrypt');
const { User } = require('../models');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { USER_ROLES } = require('../utils/constants');
const {
  MOBILE_REGEX,
  normalizeMobile,
} = require('../utils/authHelpers');

/**
 * Returns all user accounts for the Admin dashboard.
 * Password hashes are never included.
 */
async function listUsers() {
  const users = await User.find()
    .select('-passwordHash -__v')
    .sort({ createdAt: -1 })
    .lean();

  return users.map((user) => ({
    id: user._id.toString(),
    name: user.name,
    mobile: user.mobile,
    role: user.role,
    ward: user.ward || '',
    isActive: user.isActive,
    createdAt: user.createdAt,
  }));
}

/**
 * Creates a Staff, Authority, or NGO account.
 * Only an authenticated Admin should be allowed to call this service.
 */
async function createStaff(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const {
    name,
    mobile: rawMobile,
    password,
    role,
  } = payload;

  const errors = [];

  if (
    typeof name !== 'string' ||
    name.trim().length < 2 ||
    name.trim().length > 100
  ) {
    errors.push('Name must be between 2 and 100 characters.');
  }

  const mobile = normalizeMobile(rawMobile);

  if (
    typeof rawMobile !== 'string' ||
    !MOBILE_REGEX.test(mobile)
  ) {
    errors.push(
      'Mobile number must contain 10 to 15 digits (optional leading +).'
    );
  }

  if (typeof password !== 'string') {
    errors.push('Password is required.');
  } else {
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long.');
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
      errors.push('Password cannot exceed 72 bytes.');
    }
  }

  const allowedRoles = ['staff', 'authority', 'ngo'];

  if (
    typeof role !== 'string' ||
    !allowedRoles.includes(role) ||
    !USER_ROLES.includes(role)
  ) {
    errors.push('Select a valid account role.');
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed.', errors);
  }

  const existingUser = await User.findOne({ mobile })
    .select('_id')
    .lean();

  if (existingUser) {
    throw new ApiError(
      409,
      'An account with this mobile number already exists.'
    );
  }

  const passwordHash = await bcrypt.hash(
    password,
    env.bcryptSaltRounds
  );

  try {
    const user = await User.create({
      name: name.trim(),
      mobile,
      passwordHash,
      role: role,
      isActive: true,
    });

    return {
      id: user._id.toString(),
      name: user.name,
      mobile: user.mobile,
      role: user.role,
      ward: user.ward || '',
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        'An account with this mobile number already exists.'
      );
    }

    throw error;
  }
}

module.exports = {
  listUsers,
  createStaff,
};
