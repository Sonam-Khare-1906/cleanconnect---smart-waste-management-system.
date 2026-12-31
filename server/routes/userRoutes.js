
const express = require('express');

const {
  getUsers,
  addStaff,
} = require('../controllers/userController');

const {
  authenticate,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

// All user-management routes are Admin-only.
router.use(authenticate, authorizeRoles('admin'));

// GET /api/users
router.get('/', getUsers);

// POST /api/users
router.post('/', addStaff);

module.exports = router;
