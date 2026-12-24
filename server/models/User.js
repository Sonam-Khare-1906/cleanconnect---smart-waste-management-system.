const mongoose = require('mongoose');
const { USER_ROLES } = require('../utils/constants');

const MOBILE_REGEX = /^\+?[0-9]{10,15}$/;

function sanitizeUserTransform(_doc, ret) {
  delete ret.passwordHash;
  delete ret.__v;
  return ret;
}

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long.'],
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required.'],
      unique: true,
      trim: true,
      set: (value) => (typeof value === 'string' ? value.replace(/[\s-]/g, '') : value),
      match: [MOBILE_REGEX, 'Mobile number must contain 10 to 15 digits (optional leading +).'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required.'],
      select: false,
      validate: {
        validator: (value) => typeof value === 'string' && value.trim().length >= 20,
        message: 'passwordHash must be a valid hashed password string, never plain text.',
      },
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLES,
        message: 'Invalid role "{VALUE}". Allowed roles: citizen, authority, staff, ngo, admin.',
      },
      default: 'citizen',
      required: [true, 'User role is required.'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { transform: sanitizeUserTransform },
    toObject: { transform: sanitizeUserTransform },
  }
);

// Frequently queried indexes (mobile already has a unique index from the field definition)
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });

const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;
