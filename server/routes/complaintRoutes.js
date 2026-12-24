const express = require('express');
const {
  submitComplaint,
  getComplaints,
  getComplaintDetails,
  trackComplaint,
  handleVerifyComplaint,
  handleUpdateStatus,
  handleUploadBeforeImages,
  handleUploadAfterImages,
  handleReviewCompletion,
} = require('../controllers/complaintController');
const {
  authenticate,
  authorizeRoles,
  ROLE_GROUPS,
} = require('../middleware/authMiddleware');
const {
  uploadBeforeImages,
  uploadBeforeImagesRequired,
  uploadAfterImages,
} = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public tracking route (MUST be defined before "/:id")
router.get('/track/:trackingId', trackComplaint);

// Submit a new complaint (citizen only, supports multipart/form-data with beforeImages or JSON)
router.post(
  '/',
  authenticate,
  authorizeRoles(...ROLE_GROUPS.CITIZEN_ONLY),
  uploadBeforeImages,
  submitComplaint
);

// List complaints scoped by the authenticated user's role
router.get('/', authenticate, getComplaints);

// View single complaint (ownership/role checked in service layer)
router.get('/:id', authenticate, getComplaintDetails);

// Authority / Admin verification & rejection endpoint
router.patch(
  '/:id/verify',
  authenticate,
  authorizeRoles(...ROLE_GROUPS.AUTHORITY_AND_ADMIN),
  handleVerifyComplaint
);

// Lifecycle status transitions (role-specific transition checks enforced in service layer)
router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('authority', 'staff', 'admin'),
  handleUpdateStatus
);

// Separate before-cleaning and after-cleaning photograph upload routes
router.post(
  '/:id/images/before',
  authenticate,
  authorizeRoles('citizen', 'authority', 'admin'),
  uploadBeforeImagesRequired,
  handleUploadBeforeImages
);

router.post(
  '/:id/images/after',
  authenticate,
  authorizeRoles('staff', 'authority', 'admin'),
  uploadAfterImages,
  handleUploadAfterImages
);

// Authority / Admin completion evidence review (approve -> resolved or request rework)
router.patch(
  '/:id/review-completion',
  authenticate,
  authorizeRoles(...ROLE_GROUPS.AUTHORITY_AND_ADMIN),
  handleReviewCompletion
);

module.exports = router;
