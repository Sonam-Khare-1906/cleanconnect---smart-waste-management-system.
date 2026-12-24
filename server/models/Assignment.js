const mongoose = require('mongoose');
const { ASSIGNMENT_STATUSES, ACTIVE_ASSIGNMENT_STATUSES } = require('../utils/constants');

function cleanTransform(_doc, ret) {
  delete ret.__v;
  return ret;
}

const assignmentSchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: [true, 'Complaint reference (complaintId) is required.'],
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned cleaning staff reference (staffId) is required.'],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigning authority reference (assignedBy) is required.'],
    },
    assignedAt: {
      type: Date,
      default: Date.now,
      required: [true, 'Assignment timestamp (assignedAt) is required.'],
    },
    status: {
      type: String,
      enum: {
        values: ASSIGNMENT_STATUSES,
        message: 'Invalid assignment status "{VALUE}".',
      },
      default: 'assigned',
      required: [true, 'Assignment status is required.'],
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [500, 'Assignment remarks cannot exceed 500 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { transform: cleanTransform },
    toObject: { transform: cleanTransform },
  }
);

// Prevent multiple simultaneous active assignments for the same complaint
assignmentSchema.index(
  { complaintId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ACTIVE_ASSIGNMENT_STATUSES } },
    name: 'unique_active_assignment_per_complaint',
  }
);

// Indexes for staff task dashboards and authority tracking
assignmentSchema.index({ staffId: 1, status: 1, assignedAt: -1 });
assignmentSchema.index({ assignedBy: 1, assignedAt: -1 });

const Assignment = mongoose.models.Assignment || mongoose.model('Assignment', assignmentSchema);

module.exports = Assignment;
