const express = require('express');
const {
  handleCreateAssignment,
  handleGetMyTasks,
  handleUpdateAssignment,
} = require('../controllers/assignmentController');
const {
  authenticate,
  authorizeRoles,
  ROLE_GROUPS,
} = require('../middleware/authMiddleware');

const router = express.Router();

// Assign verified complaint to active cleaning staff (authority / admin only)
router.post(
  '/',
  authenticate,
  authorizeRoles(...ROLE_GROUPS.AUTHORITY_AND_ADMIN),
  handleCreateAssignment
);

// View tasks assigned to the logged-in cleaning staff member
router.get(
  '/my-tasks',
  authenticate,
  authorizeRoles(...ROLE_GROUPS.STAFF_AND_ADMIN),
  handleGetMyTasks
);

// Update task progress (staff for own task; authority/admin for cancellation)
router.patch(
  '/:id',
  authenticate,
  authorizeRoles('staff', 'authority', 'admin'),
  handleUpdateAssignment
);

module.exports = router;
