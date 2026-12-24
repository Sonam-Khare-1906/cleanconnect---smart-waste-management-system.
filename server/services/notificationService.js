const { Notification } = require('../models');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

const STATUS_LABELS = Object.freeze({
  submitted: 'Submitted',
  under_review: 'Under Review',
  verified: 'Verified',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  cleaning_completed: 'Cleaning Completed',
  resolved: 'Resolved',
  rejected: 'Rejected',
});

/**
 * Creates an in-app notification linked to a user and optional complaint.
 */
async function createNotification({ userId, complaintId = null, message }) {
  return Notification.create({
    userId,
    complaintId,
    message: String(message).trim().slice(0, 500),
    isRead: false,
  });
}

function buildStatusNotificationMessage(trackingId, newStatus, rejectionReason = null) {
  switch (newStatus) {
    case 'submitted':
      return `Your complaint ${trackingId} has been submitted and is awaiting authority review.`;
    case 'under_review':
      return `Your complaint ${trackingId} is now under review by the municipal authority.`;
    case 'verified':
      return `Your complaint ${trackingId} has been verified and approved for cleanup assignment.`;
    case 'rejected':
      return rejectionReason
        ? `Your complaint ${trackingId} was rejected. Reason: ${rejectionReason}`
        : `Your complaint ${trackingId} was rejected by the municipal authority.`;
    case 'assigned':
      return `Your complaint ${trackingId} has been assigned to cleaning staff.`;
    case 'in_progress':
      return `Cleaning work has started on your complaint ${trackingId}.`;
    case 'cleaning_completed':
      return `Cleaning has been completed for ${trackingId}. Completion evidence is awaiting authority verification.`;
    case 'resolved':
      return `Completion approved! Your complaint ${trackingId} has been resolved. Thank you for helping keep the community clean.`;
    default:
      return `Status for complaint ${trackingId} changed to ${STATUS_LABELS[newStatus] || newStatus}.`;
  }
}

async function notifyComplaintStatusChange({
  citizenId,
  complaintObjectId,
  trackingId,
  newStatus,
  rejectionReason = null,
}) {
  const message = buildStatusNotificationMessage(trackingId, newStatus, rejectionReason);
  return createNotification({
    userId: citizenId,
    complaintId: complaintObjectId,
    message,
  });
}

async function notifyStaffAssignment({ staffId, complaintObjectId, trackingId, address }) {
  return createNotification({
    userId: staffId,
    complaintId: complaintObjectId,
    message: `New cleaning task assigned: ${trackingId} at ${address}. Please review and accept the task.`,
  });
}

async function notifyAuthorityCompletionReady({ authorityId, complaintObjectId, trackingId }) {
  if (!authorityId) return null;
  return createNotification({
    userId: authorityId,
    complaintId: complaintObjectId,
    message: `Cleaning completed for ${trackingId}. Please review after-cleaning evidence to approve or request rework.`,
  });
}

async function notifyStaffReworkRequested({ staffId, complaintObjectId, trackingId, remarks }) {
  if (!staffId) return null;
  return createNotification({
    userId: staffId,
    complaintId: complaintObjectId,
    message: `Rework requested for ${trackingId}. Remarks: ${remarks}`,
  });
}

async function notifyStaffCompletionApproved({ staffId, complaintObjectId, trackingId }) {
  if (!staffId) return null;
  return createNotification({
    userId: staffId,
    complaintId: complaintObjectId,
    message: `Your cleaning completion for ${trackingId} was approved and the complaint is now resolved.`,
  });
}

/**
 * Lists notifications belonging strictly to the authenticated user.
 */
async function listUserNotifications(query, user) {
  const filter = { userId: user._id };

  if (query.isRead === 'true') {
    filter.isRead = true;
  } else if (query.isRead === 'false') {
    filter.isRead = false;
  }

  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate('complaintId', 'complaintId title status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId: user._id, isRead: false }),
  ]);

  return {
    notifications: notifications.map((doc) => {
      const n = typeof doc.toObject === 'function' ? doc.toObject() : doc;
      return {
        id: n._id.toString(),
        message: n.message,
        isRead: Boolean(n.isRead),
        createdAt: n.createdAt || null,
        complaint:
          n.complaintId && typeof n.complaintId === 'object' && n.complaintId.complaintId
            ? {
                id: n.complaintId._id.toString(),
                complaintId: n.complaintId.complaintId,
                title: n.complaintId.title,
                status: n.complaintId.status,
              }
            : null,
      };
    }),
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Marks a single notification as read (ownership enforced).
 */
async function markNotificationAsRead(notificationId, user) {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, 'Invalid notification ID format.');
  }

  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }

  if (notification.userId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Access denied. You can only manage your own notifications.');
  }

  if (!notification.isRead) {
    notification.isRead = true;
    await notification.save();
  }

  return {
    id: notification._id.toString(),
    message: notification.message,
    isRead: notification.isRead,
    createdAt: notification.createdAt || null,
  };
}

/**
 * Marks all unread notifications belonging to the authenticated user as read.
 */
async function markAllNotificationsAsRead(user) {
  const result = await Notification.updateMany(
    { userId: user._id, isRead: false },
    { $set: { isRead: true } }
  );
  return { modifiedCount: result.modifiedCount || 0 };
}

module.exports = {
  createNotification,
  buildStatusNotificationMessage,
  notifyComplaintStatusChange,
  notifyStaffAssignment,
  notifyAuthorityCompletionReady,
  notifyStaffReworkRequested,
  notifyStaffCompletionApproved,
  listUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
