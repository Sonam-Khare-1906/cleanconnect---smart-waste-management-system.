const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const {
  listUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} = require('../services/notificationService');

const handleGetNotifications = asyncHandler(async (req, res) => {
  const result = await listUserNotifications(req.query, req.user);
  return sendSuccess(res, 200, 'Notifications retrieved successfully.', result);
});

const handleMarkAsRead = asyncHandler(async (req, res) => {
  const notification = await markNotificationAsRead(req.params.id, req.user);
  return sendSuccess(res, 200, 'Notification marked as read.', { notification });
});

const handleMarkAllAsRead = asyncHandler(async (req, res) => {
  const result = await markAllNotificationsAsRead(req.user);
  return sendSuccess(res, 200, 'All notifications marked as read.', result);
});

module.exports = {
  handleGetNotifications,
  handleMarkAsRead,
  handleMarkAllAsRead,
};
