const mongoose = require('mongoose');
const {
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
  WASTE_CATEGORIES,
} = require('../utils/constants');

const TRACKING_ID_REGEX = /^CC-\d{4}-\d{4,}$/;
const SAFE_IMAGE_URL_REGEX = /^(https?:\/\/|\/uploads\/)\S+$/i;

const locationSchema = new mongoose.Schema(
  {
    latitude: {
      type: Number,
      min: [-90, 'Latitude must be between -90 and 90.'],
      max: [90, 'Latitude must be between -90 and 90.'],
    },
    longitude: {
      type: Number,
      min: [-180, 'Longitude must be between -180 and 180.'],
      max: [180, 'Longitude must be between -180 and 180.'],
    },
  },
  { _id: false }
);

function cleanTransform(_doc, ret) {
  delete ret.__v;
  return ret;
}

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: [true, 'Complaint tracking ID is required.'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [TRACKING_ID_REGEX, 'Complaint ID must follow the format CC-YYYY-NNNN (e.g., CC-2026-0001).'],
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Citizen user reference (citizenId) is required.'],
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required.'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters long.'],
      maxlength: [140, 'Title cannot exceed 140 characters.'],
    },
    category: {
      type: String,
      required: [true, 'Waste category is required.'],
      trim: true,
      enum: {
        values: WASTE_CATEGORIES,
        message: 'Invalid waste category "{VALUE}".',
      },
    },
    description: {
      type: String,
      required: [true, 'Problem description is required.'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long.'],
      maxlength: [2000, 'Description cannot exceed 2000 characters.'],
    },
    address: {
      type: String,
      required: [true, 'Street address or landmark is required.'],
      trim: true,
      minlength: [5, 'Address must be at least 5 characters long.'],
      maxlength: [300, 'Address cannot exceed 300 characters.'],
    },
    location: {
      type: locationSchema,
      default: undefined,
      validate: {
        validator(value) {
          if (!value) return true;
          const hasLat = typeof value.latitude === 'number' && !Number.isNaN(value.latitude);
          const hasLng = typeof value.longitude === 'number' && !Number.isNaN(value.longitude);
          return hasLat === hasLng;
        },
        message: 'Both latitude and longitude must be provided together.',
      },
    },
    beforeImages: {
      type: [
        {
          type: String,
          trim: true,
          match: [SAFE_IMAGE_URL_REGEX, 'Each image must be a valid HTTP(S) URL or /uploads/ path.'],
        },
      ],
      default: [],
      validate: {
        validator: (images) => Array.isArray(images) && images.length <= 5,
        message: 'A complaint can include at most 5 before-cleaning images.',
      },
    },
    afterImages: {
      type: [
        {
          type: String,
          trim: true,
          match: [SAFE_IMAGE_URL_REGEX, 'Each image must be a valid HTTP(S) URL or /uploads/ path.'],
        },
      ],
      default: [],
      validate: {
        validator: (images) => Array.isArray(images) && images.length <= 5,
        message: 'A complaint can include at most 5 after-cleaning images.',
      },
    },
    completionRemarks: {
      type: String,
      trim: true,
      maxlength: [1000, 'Completion remarks cannot exceed 1000 characters.'],
      default: '',
    },
    completedAt: {
      type: Date,
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: COMPLAINT_STATUSES,
        message: 'Invalid complaint status "{VALUE}".',
      },
      default: 'submitted',
      required: [true, 'Complaint status is required.'],
    },
    priority: {
      type: String,
      enum: {
        values: COMPLAINT_PRIORITIES,
        message: 'Invalid priority "{VALUE}". Allowed values: low, medium, high, critical.',
      },
      default: 'medium',
      required: [true, 'Complaint priority is required.'],
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters.'],
      default: null,
      validate: {
        validator(value) {
          if (this.status === 'rejected') {
            return typeof value === 'string' && value.trim().length > 0;
          }
          return true;
        },
        message: 'A rejectionReason is required when complaint status is "rejected".',
      },
    },
  },
  {
    timestamps: true,
    toJSON: { transform: cleanTransform },
    toObject: { transform: cleanTransform },
  }
);

// Frequently searched indexes (complaintId already has a unique index from the field definition)
complaintSchema.index({ citizenId: 1, createdAt: -1 });
complaintSchema.index({ status: 1, priority: -1, createdAt: -1 });
complaintSchema.index({ category: 1, status: 1 });
complaintSchema.index({ createdAt: -1 });

const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
