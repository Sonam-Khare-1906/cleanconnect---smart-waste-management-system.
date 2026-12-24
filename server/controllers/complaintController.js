const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const {
  createComplaint,
  listComplaints,
  getComplaintById,
  trackComplaintByTrackingId,
  verifyComplaint,
  updateComplaintStatus,
  uploadComplaintImages,
  reviewCompletionEvidence,
} = require('../services/complaintService');

/**
 * POST /api/complaints
 * Submits a new waste complaint (citizen role).
 */
const submitComplaint = asyncHandler(async (req, res) => {
  const complaint = await createComplaint(req.body, req.files, req.user);
  return sendSuccess(res, 201, 'Complaint submitted successfully.', { complaint });
});

/**
 * GET /api/complaints
 * Returns complaints visible to the logged-in user's role with optional filters and pagination.
 */
const getComplaints = asyncHandler(async (req, res) => {
  const result = await listComplaints(req.query, req.user);
  return sendSuccess(res, 200, 'Complaints retrieved successfully.', result);
});

/**
 * GET /api/complaints/:id
 * Returns detailed view of a single complaint if the user is authorized.
 */
const getComplaintDetails = asyncHandler(async (req, res) => {
  const complaint = await getComplaintById(req.params.id, req.user);
  return sendSuccess(res, 200, 'Complaint details retrieved successfully.', { complaint });
});

/**
 * GET /api/complaints/track/:trackingId
 * Public tracking endpoint exposing only safe non-personal complaint information.
 */
const trackComplaint = asyncHandler(async (req, res) => {
  const tracking = await trackComplaintByTrackingId(req.params.trackingId);
  return sendSuccess(res, 200, 'Complaint tracking details retrieved.', { tracking });
});

/**
 * PATCH /api/complaints/:id/verify
 * Allows authority or admin to move to under_review, verify, or reject (with reason).
 */
const handleVerifyComplaint = asyncHandler(async (req, res) => {
  const complaint = await verifyComplaint(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Complaint verification decision recorded.', { complaint });
});

/**
 * PATCH /api/complaints/:id/status
 * Updates complaint lifecycle status following transition and role rules.
 */
const handleUpdateStatus = asyncHandler(async (req, res) => {
  const complaint = await updateComplaintStatus(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Complaint status updated successfully.', { complaint });
});

/**
 * POST /api/complaints/:id/images/before
 * Uploads additional before-cleaning photographs separately from completion evidence.
 */
const handleUploadBeforeImages = asyncHandler(async (req, res) => {
  const complaint = await uploadComplaintImages(req.params.id, 'before', req.files, req.user);
  return sendSuccess(res, 200, 'Before-cleaning images uploaded successfully.', { complaint });
});

/**
 * POST /api/complaints/:id/images/after
 * Uploads after-cleaning completion photographs separately from before-cleaning evidence.
 */
const handleUploadAfterImages = asyncHandler(async (req, res) => {
  const remarks = req.body && req.body.completionRemarks;
  const complaint = await uploadComplaintImages(
    req.params.id,
    'after',
    req.files,
    req.user,
    remarks
  );
  return sendSuccess(res, 200, 'After-cleaning evidence uploaded successfully.', { complaint });
});

/**
 * PATCH /api/complaints/:id/review-completion
 * Allows authority or admin to approve completion evidence (resolve) or request rework.
 */
const handleReviewCompletion = asyncHandler(async (req, res) => {
  const complaint = await reviewCompletionEvidence(req.params.id, req.body, req.user);
  return sendSuccess(res, 200, 'Completion verification recorded.', { complaint });
});

module.exports = {
  submitComplaint,
  getComplaints,
  getComplaintDetails,
  trackComplaint,
  handleVerifyComplaint,
  handleUpdateStatus,
  handleUploadBeforeImages,
  handleUploadAfterImages,
  handleReviewCompletion,
};
