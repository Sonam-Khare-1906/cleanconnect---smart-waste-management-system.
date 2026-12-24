const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const {
  registerCitizen,
  loginUser,
  getCurrentUserProfile,
} = require('../services/authService');

/**
 * POST /api/auth/register
 * Registers a new citizen account and returns a JWT access token.
 */
const register = asyncHandler(async (req, res) => {
  const result = await registerCitizen(req.body);
  return sendSuccess(res, 201, 'Citizen account registered successfully.', result);
});

/**
 * POST /api/auth/login
 * Authenticates an existing user with mobile number and password.
 */
const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  return sendSuccess(res, 200, 'Login successful.', result);
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
const getMe = asyncHandler(async (req, res) => {
  const result = getCurrentUserProfile(req.user);
  return sendSuccess(res, 200, 'Authenticated user profile retrieved.', result);
});

module.exports = {
  register,
  login,
  getMe,
};
