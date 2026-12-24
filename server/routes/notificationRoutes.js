const express = require('express');
const {
  handleGetNotifications,
  handleMarkAsRead,
  handleMarkAllAsRead,
} = require('../controllers/notificationController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticate, handleGetNotifications);
router.patch('/read-all', authenticate, handleMarkAllAsRead);
router.patch('/:id/read', authenticate, handleMarkAsRead);

module.exports = router;
