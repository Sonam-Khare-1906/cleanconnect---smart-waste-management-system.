const USER_ROLES = Object.freeze([
  'citizen',
  'authority',
  'staff',
  'ngo',
  'admin',
]);

const COMPLAINT_STATUSES = Object.freeze([
  'submitted',
  'under_review',
  'verified',
  'assigned',
  'in_progress',
  'cleaning_completed',
  'resolved',
  'rejected',
]);

const COMPLAINT_PRIORITIES = Object.freeze([
  'low',
  'medium',
  'high',
  'critical',
]);

const WASTE_CATEGORIES = Object.freeze([
  'Roadside Garbage',
  'Water Body Pollution',
  'Residential Waste',
  'Public Dustbin Overflow',
  'Industrial Waste',
  'Other Waste-Related Problems',
]);

const ASSIGNMENT_STATUSES = Object.freeze([
  'assigned',
  'accepted',
  'in_progress',
  'completed',
  'cancelled',
]);

const ACTIVE_ASSIGNMENT_STATUSES = Object.freeze([
  'assigned',
  'accepted',
  'in_progress',
]);

module.exports = {
  USER_ROLES,
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
  WASTE_CATEGORIES,
  ASSIGNMENT_STATUSES,
  ACTIVE_ASSIGNMENT_STATUSES,
};
