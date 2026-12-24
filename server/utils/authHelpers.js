const jwt = require('jsonwebtoken');
const env = require('../config/env');

const MOBILE_REGEX = /^\+?[0-9]{10,15}$/;

/**
 * Strips spaces/hyphens from a mobile string so uniqueness checks stay consistent.
 */
function normalizeMobile(mobile) {
  if (typeof mobile !== 'string') return '';
  return mobile.trim().replace(/[\s-]/g, '');
}

/**
 * Masks sensitive middle digits of a mobile number for views where full contact info
 * must remain protected (e.g., NGO or public tracking views).
 */
function maskMobile(mobile) {
  const normalized = normalizeMobile(mobile);
  if (normalized.length < 4) return '****';
  const tail = normalized.slice(-4);
  return `${'*'.repeat(Math.max(normalized.length - 4, 4))}${tail}`;
}

/**
 * Returns a safe, explicit user profile object with passwordHash and internal fields excluded.
 */
function formatUserProfile(user) {
  if (!user) return null;
  return {
    id: user._id ? user._id.toString() : user.id,
    name: user.name,
    mobile: user.mobile,
    role: user.role,
    isActive: Boolean(user.isActive),
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null,
  };
}

/**
 * Returns citizen details appropriate for the requesting user's role.
 * Only the account owner, Municipal Authority, or Admin may see the full mobile number.
 */
function sanitizeCitizenForViewer(citizen, viewer) {
  if (!citizen) return null;
  const citizenId = citizen._id ? citizen._id.toString() : citizen.id;
  const viewerId = viewer && (viewer._id ? viewer._id.toString() : viewer.id);
  const canViewFullMobile =
    Boolean(viewer) &&
    (viewerId === citizenId || viewer.role === 'authority' || viewer.role === 'admin');

  return {
    id: citizenId,
    name: citizen.name,
    mobile: canViewFullMobile ? citizen.mobile : maskMobile(citizen.mobile),
  };
}

/**
 * Signs a short-lived HS256 JWT containing only the user ID (sub) and role.
 */
function signAccessToken(user) {
  const payload = {
    sub: user._id.toString(),
    role: user.role,
  };
  return jwt.sign(payload, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });
}

/**
 * Verifies a JWT signature, algorithm, issuer, audience, and expiration.
 */
function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });
}

module.exports = {
  MOBILE_REGEX,
  normalizeMobile,
  maskMobile,
  formatUserProfile,
  sanitizeCitizenForViewer,
  signAccessToken,
  verifyAccessToken,
};
