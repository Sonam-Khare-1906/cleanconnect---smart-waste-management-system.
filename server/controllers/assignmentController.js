const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const {
  createAssignment,
  getMyAssignedTasks,
  updateAssignment,
} = require('../services/assignmentService');

const handleCreateAssignment = asyncHandler(async (req, res) => {
  const assignment = await createAssignment(req.body, req.user);
  return sendSuccess(res, 201, 'Task assigned to cleaning staff successfully.', { assignment });
});

const handleGetMyTasks = asyncHandler(async (req, res) => {
  const result = await getMyAssignedTasks(req.query, req.user);
  return sendSuccess(res, 200, 'Assigned tasks retrieved successfully.', result);
});

const handleUpdateAssignment = asyncHandler(async (req, res) => {
  const assignment = await updateAssignment(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Assignment status updated successfully.', { assignment });
});

module.exports = {
  handleCreateAssignment,
  handleGetMyTasks,
  handleUpdateAssignment,
};
