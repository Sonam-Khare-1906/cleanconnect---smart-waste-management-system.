const mongoose = require('mongoose');
const { COMPLAINT_STATUSES } = require('../utils/constants');

function cleanTransform(_doc, ret) {
  delete ret.__v;
  return ret;
}

const complaintHistorySchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: [true, 'Complaint reference (complaintId) is required.'],
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Actor reference (updatedBy) is required.'],
    },
    oldStatus: {
      type: String,
      enum: {
        values: [...COMPLAINT_STATUSES, null],
        message: 'Invalid previous status "{VALUE}".',
      },
      default: null, // null for the initial "submitted" audit entry
    },
    newStatus: {
      type: String,
      enum: {
        values: COMPLAINT_STATUSES,
        message: 'Invalid new status "{VALUE}".',
      },
      required: [true, 'New status (newStatus) is required.'],
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [500, 'History remarks cannot exceed 500 characters.'],
      default: '',
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
    toJSON: { transform: cleanTransform },
    toObject: { transform: cleanTransform },
  }
);

// Fast timeline lookups by complaint or actor
complaintHistorySchema.index({ complaintId: 1, updatedAt: -1 });
complaintHistorySchema.index({ updatedBy: 1, updatedAt: -1 });

const ComplaintHistory =
  mongoose.models.ComplaintHistory ||
  mongoose.model('ComplaintHistory', complaintHistorySchema);

module.exports = ComplaintHistory;
