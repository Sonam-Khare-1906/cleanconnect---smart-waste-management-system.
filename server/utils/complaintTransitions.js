const ApiError = require('./ApiError');

// Valid status transitions across the 8-state CleanConnect complaint lifecycle
const ALLOWED_TRANSITIONS = Object.freeze({
  submitted: Object.freeze(['under_review', 'verified', 'rejected']),
  under_review: Object.freeze(['verified', 'rejected']),
  verified: Object.freeze(['assigned', 'rejected']),
  assigned: Object.freeze(['in_progress', 'verified']),
  in_progress: Object.freeze(['cleaning_completed', 'assigned']),
  cleaning_completed: Object.freeze(['resolved', 'in_progress']),
  resolved: Object.freeze([]),
  rejected: Object.freeze([]),
});

// Which roles may perform each specific status transition (admin can perform all valid transitions)
const TRANSITION_ROLE_RULES = Object.freeze({
  'submitted->under_review': ['authority', 'admin'],
  'submitted->verified': ['authority', 'admin'],
  'submitted->rejected': ['authority', 'admin'],
  'under_review->verified': ['authority', 'admin'],
  'under_review->rejected': ['authority', 'admin'],
  'verified->assigned': ['authority', 'admin'],
  'verified->rejected': ['authority', 'admin'],
  'assigned->verified': ['authority', 'admin'],
  'assigned->in_progress': ['staff', 'admin'],
  'in_progress->cleaning_completed': ['staff', 'admin'],
  'in_progress->assigned': ['staff', 'authority', 'admin'],
  'cleaning_completed->resolved': ['authority', 'admin'],
  'cleaning_completed->in_progress': ['authority', 'admin'],
});

const EVIDENCE_VISIBLE_STATUSES = new Set(['cleaning_completed', 'resolved']);

/**
 * Validates that a complaint status transition is allowed by the lifecycle state machine
 * AND that the requesting user's role is permitted to perform it.
 */
function assertValidStatusTransition(currentStatus, nextStatus, actorRole) {
  if (currentStatus === nextStatus) {
    throw new ApiError(400, `Complaint is already in "${currentStatus}" status.`);
  }

  const allowedNext = ALLOWED_TRANSITIONS[currentStatus] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition from "${currentStatus}" to "${nextStatus}".`
    );
  }

  const ruleKey = `${currentStatus}->${nextStatus}`;
  const permittedRoles = TRANSITION_ROLE_RULES[ruleKey] || ['admin'];
  if (!permittedRoles.includes(actorRole)) {
    throw new ApiError(
      403,
      `Role "${actorRole}" is not authorized to move a complaint from "${currentStatus}" to "${nextStatus}".`
    );
  }
}

function isCompletionEvidenceAuthorized(complaint) {
  if (!complaint) return false;
  return (
    EVIDENCE_VISIBLE_STATUSES.has(complaint.status) &&
    Array.isArray(complaint.afterImages) &&
    complaint.afterImages.length > 0
  );
}

module.exports = {
  ALLOWED_TRANSITIONS,
  TRANSITION_ROLE_RULES,
  EVIDENCE_VISIBLE_STATUSES,
  assertValidStatusTransition,
  isCompletionEvidenceAuthorized,
};
