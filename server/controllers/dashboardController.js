const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const {
  getAdminDashboard,
  getAuthorityDashboard,
  getStaffDashboard,
} = require('../services/dashboardService');

const handleAdminDashboard = asyncHandler(async (_req, res) => {
  const metrics = await getAdminDashboard();
  return sendSuccess(res, 200, 'Admin dashboard metrics retrieved.', { metrics });
});

const handleAuthorityDashboard = asyncHandler(async (_req, res) => {
  const metrics = await getAuthorityDashboard();
  return sendSuccess(res, 200, 'Authority dashboard metrics retrieved.', { metrics });
});

const handleStaffDashboard = asyncHandler(async (req, res) => {
  const metrics = await getStaffDashboard(req.user);
  return sendSuccess(res, 200, 'Staff dashboard metrics retrieved.', { metrics });
});

module.exports = {
  handleAdminDashboard,
  handleAuthorityDashboard,
  handleStaffDashboard,
};
