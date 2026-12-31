
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const {
  listUsers,
  createStaff,
} = require('../services/userService');

/**
 * GET /api/users
 * Retrieves all registered users for Admin.
 */
const getUsers = asyncHandler(async (req, res) => {
  const users = await listUsers();

  return sendSuccess(
    res,
    200,
    'Users retrieved successfully.',
    { users }
  );
});

/**
 * POST /api/users
 * Creates a Staff, Authority, or NGO account.
 */
const addStaff = asyncHandler(async (req, res) => {
  console.log('[DEBUG] Request role:', req.body.role);

  const user = await createStaff(req.body);

  console.log('[DEBUG] Service returned role:', user.role);

  return sendSuccess(
    res,
    201,
    'Account created successfully.',
    { user }
  );
});

module.exports = {
  getUsers,
  addStaff,
};
