const mongoose = require('mongoose');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { USER_ROLES } = require('../utils/constants');
const { verifyAccessToken } = require('../utils/authHelpers');

// Reusable role groups matching CleanConnect SRS permissions
const ROLE_GROUPS = Object.freeze({
  CITIZEN_ONLY: Object.freeze(['citizen']),
  AUTHORITY_AND_ADMIN: Object.freeze(['authority', 'admin']),
  STAFF_AND_ADMIN: Object.freeze(['staff', 'admin']),
  NGO_AUTHORITY_ADMIN: Object.freeze(['ngo', 'authority', 'admin']),
  ADMIN_ONLY: Object.freeze(['admin']),
});

/**
 * Authentication middleware:
 * - Reads the Authorization: Bearer <token> header.
 * - Verifies JWT signature, algorithm, issuer, audience, and expiry.
 * - Loads the current active user from MongoDB (never exposing passwordHash).
 * - Attaches req.user and req.auth for downstream handlers.
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || typeof authHeader !== 'string') {
    throw new ApiError(401, 'Authentication token is required. Use Authorization: Bearer <token>.');
  }

  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    throw new ApiError(401, 'Invalid Authorization header format. Expected: Bearer <token>.');
  }

  const token = parts[1];
  let decoded;

  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Authentication token has expired. Please log in again.');
    }
    throw new ApiError(401, 'Invalid authentication token.');
  }

  const userId = decoded && decoded.sub;
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(401, 'Invalid authentication token payload.');
  }

  const user = await User.findById(userId).select('-passwordHash');
  if (!user) {
    throw new ApiError(401, 'Account associated with this token no longer exists.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  req.user = user;
  req.auth = {
    userId: user._id.toString(),
    role: user.role,
  };

  next();
});

/**
 * Role-based authorization middleware factory.
 * Restricts a route to users whose role is included in allowedRoles.
 */
function authorizeRoles(...allowedRoles) {
  const invalidRoles = allowedRoles.filter((role) => !USER_ROLES.includes(role));
  if (invalidRoles.length > 0) {
    throw new Error(`authorizeRoles received invalid role(s): ${invalidRoles.join(', ')}`);
  }

  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. Role "${req.user.role}" is not authorized for this resource.`
        )
      );
    }

    return next();
  };
}

/**
 * Ownership guard for user-scoped routes:
 * Allows access if req.params[paramName] matches the logged-in user's ID,
 * or if the user holds one of the specified elevated roles.
 */
function authorizeSelfOrRoles(paramName = 'userId', ...elevatedRoles) {
  const invalidRoles = elevatedRoles.filter((role) => !USER_ROLES.includes(role));
  if (invalidRoles.length > 0) {
    throw new Error(`authorizeSelfOrRoles received invalid role(s): ${invalidRoles.join(', ')}`);
  }

  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    const targetId = req.params ? req.params[paramName] : undefined;
    const isOwner = Boolean(targetId) && req.user._id.toString() === String(targetId);
    const hasElevatedRole = elevatedRoles.includes(req.user.role);

    if (!isOwner && !hasElevatedRole) {
      return next(new ApiError(403, 'Access denied. You can only access your own records.'));
    }

    return next();
  };
}

module.exports = {
  ROLE_GROUPS,
  authenticate,
  authorizeRoles,
  requireRole: authorizeRoles,
  authorizeSelfOrRoles,
};
