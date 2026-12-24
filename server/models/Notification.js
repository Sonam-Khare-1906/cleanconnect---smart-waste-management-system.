const mongoose = require('mongoose');

function cleanTransform(_doc, ret) {
  delete ret.__v;
  return ret;
}

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient user reference (userId) is required.'],
    },
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null,
    },
    message: {
      type: String,
      required: [true, 'Notification message is required.'],
      trim: true,
      minlength: [3, 'Notification message must be at least 3 characters long.'],
      maxlength: [500, 'Notification message cannot exceed 500 characters.'],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: { transform: cleanTransform },
    toObject: { transform: cleanTransform },
  }
);

// Fast unread-notification inbox queries per user
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ complaintId: 1 });

const Notification =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

module.exports = Notification;
