const express = require('express');
const {
  handleAdminDashboard,
  handleAuthorityDashboard,
  handleStaffDashboard,
} = require('../controllers/dashboardController');
const {
  authenticate,
  authorizeRoles,
  ROLE_GROUPS,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/admin', authenticate, authorizeRoles(...ROLE_GROUPS.ADMIN_ONLY), handleAdminDashboard);
router.get(
  '/authority',
  authenticate,
  authorizeRoles(...ROLE_GROUPS.AUTHORITY_AND_ADMIN),
  handleAuthorityDashboard
);
router.get(
  '/staff',
  authenticate,
  authorizeRoles(...ROLE_GROUPS.STAFF_AND_ADMIN),
  handleStaffDashboard
);

module.exports = router;
