const mongoose = require('mongoose');
const {
  Complaint,
  ComplaintHistory,
  Assignment,
  Counter,
} = require('../models');
const {
  uploadImageBuffer,
  deleteImage,
} = require('../config/cloudinary');
const {
  WASTE_CATEGORIES,
  COMPLAINT_STATUSES,
  COMPLAINT_PRIORITIES,
} = require('../utils/constants');
const {
  assertValidStatusTransition,
  isCompletionEvidenceAuthorized,
} = require('../utils/complaintTransitions');
const { sanitizeCitizenForViewer } = require('../utils/authHelpers');
const {
  notifyComplaintStatusChange,
  notifyStaffCompletionApproved,
  notifyStaffReworkRequested,
} = require('./notificationService');
const ApiError = require('../utils/ApiError');

const TRACKING_ID_REGEX = /^CC-\d{4}-\d{4,}$/;
const SAFE_EXTERNAL_URL_REGEX = /^https:\/\/\S+$/i;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Generates an atomic sequential tracking ID such as CC-2026-0001.
 */
async function generateTrackingId(year = new Date().getFullYear()) {
  const counterKey = `complaint_${year}`;
  const counter = await Counter.findOneAndUpdate(
    { _id: counterKey },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  const padded = String(counter.seq).padStart(4, '0');
  return `CC-${year}-${padded}`;
}

/**
 * Parses and validates optional latitude and longitude inputs (supports JSON numbers or multipart strings).
 */
function parseLocation(body) {
  const rawLat = body.latitude ?? (body.location && body.location.latitude);
  const rawLng = body.longitude ?? (body.location && body.location.longitude);

  const hasLat = rawLat !== undefined && rawLat !== null && String(rawLat).trim() !== '';
  const hasLng = rawLng !== undefined && rawLng !== null && String(rawLng).trim() !== '';

  if (!hasLat && !hasLng) return undefined;
  if (hasLat !== hasLng) {
    throw new ApiError(400, 'Both latitude and longitude must be provided together.');
  }

  const latitude = Number(rawLat);
  const longitude = Number(rawLng);

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new ApiError(400, 'Latitude must be a valid number between -90 and 90.');
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new ApiError(400, 'Longitude must be a valid number between -180 and 180.');
  }

  return { latitude, longitude };
}

/**
 * Formats completion evidence only when authorized (after cleaning completion or resolution).
 */
function formatCompletionEvidence(complaint) {
  if (!isCompletionEvidenceAuthorized(complaint)) {
    return null;
  }
  return {
    afterImages: complaint.afterImages,
    completionRemarks: complaint.completionRemarks || '',
    completedAt: complaint.completedAt || null,
    authorityVerificationStatus: complaint.status === 'resolved' ? 'approved' : 'pending_review',
  };
}

/**
 * Shapes complaint payload appropriately for the authenticated viewer's role.
 */
function formatComplaintForViewer(complaintDoc, viewer, statusHistory = undefined) {
  const complaint = typeof complaintDoc.toObject === 'function' ? complaintDoc.toObject() : complaintDoc;
  const citizenInfo =
    complaint.citizenId && typeof complaint.citizenId === 'object' && complaint.citizenId.name
      ? sanitizeCitizenForViewer(complaint.citizenId, viewer)
      : { id: complaint.citizenId ? complaint.citizenId.toString() : null };

  const result = {
    id: complaint._id.toString(),
    complaintId: complaint.complaintId,
    title: complaint.title,
    category: complaint.category,
    description: complaint.description,
    address: complaint.address,
    location: complaint.location || null,
    beforeImages: complaint.beforeImages || [],
    status: complaint.status,
    priority: complaint.priority,
    rejectionReason: complaint.status === 'rejected' ? complaint.rejectionReason : null,
    citizen: citizenInfo,
    submittedAt: complaint.createdAt || null,
    updatedAt: complaint.updatedAt || null,
    completionEvidence: formatCompletionEvidence(complaint),
  };

  if (statusHistory !== undefined) {
    result.statusHistory = statusHistory.map((entry) => ({
      id: entry._id.toString(),
      oldStatus: entry.oldStatus,
      newStatus: entry.newStatus,
      remarks: entry.remarks || '',
      updatedAt: entry.updatedAt || null,
      updatedBy:
        entry.updatedBy && typeof entry.updatedBy === 'object' && entry.updatedBy.role
          ? { name: entry.updatedBy.name, role: entry.updatedBy.role }
          : null,
    }));
  }

  return result;
}

/**
 * Shapes safe public tracking response — strips all citizen/staff personal information.
 */
function formatPublicTrackingPayload(complaintDoc, statusHistory = []) {
  const complaint = typeof complaintDoc.toObject === 'function' ? complaintDoc.toObject() : complaintDoc;
  return {
    complaintId: complaint.complaintId,
    title: complaint.title,
    category: complaint.category,
    address: complaint.address,
    location: complaint.location || null,
    beforeImages: complaint.beforeImages || [],
    status: complaint.status,
    priority: complaint.priority,
    rejectionReason: complaint.status === 'rejected' ? complaint.rejectionReason : null,
    submittedAt: complaint.createdAt || null,
    updatedAt: complaint.updatedAt || null,
    statusHistory: statusHistory.map((entry) => ({
      oldStatus: entry.oldStatus,
      newStatus: entry.newStatus,
      remarks: entry.remarks || '',
      updatedAt: entry.updatedAt || null,
    })),
    completionEvidence: formatCompletionEvidence(complaint),
  };
}

/**
 * Checks whether a user is allowed to view a specific complaint record.
 */
async function ensureCanViewComplaint(complaint, user) {
  const citizenId =
    complaint.citizenId && complaint.citizenId._id
      ? complaint.citizenId._id.toString()
      : String(complaint.citizenId);

  if (user.role === 'admin' || user.role === 'authority') {
    return;
  }

  if (user.role === 'citizen') {
    if (citizenId !== user._id.toString()) {
      throw new ApiError(403, 'Access denied. You can only view your own complaints.');
    }
    return;
  }

  if (user.role === 'staff') {
    const assignment = await Assignment.findOne({
      complaintId: complaint._id,
      staffId: user._id,
    })
      .select('_id')
      .lean();
    if (!assignment) {
      throw new ApiError(403, 'Access denied. This complaint is not assigned to you.');
    }
    return;
  }

  if (user.role === 'ngo') {
    if (complaint.status === 'rejected') {
      throw new ApiError(403, 'Access denied. Rejected complaints are not visible to NGOs.');
    }
    return;
  }

  throw new ApiError(403, 'Access denied.');
}

async function uploadFilesToCloudinary(files, folder) {
  const uploaded = [];
  try {
    for (const file of files) {
      const result = await uploadImageBuffer(file.buffer, { folder });
      uploaded.push(result);
    }
    return uploaded;
  } catch (err) {
    await Promise.all(uploaded.map((img) => deleteImage(img.publicId)));
    throw err;
  }
}

/**
 * Creates a new waste complaint (citizen only), uploads before-cleaning photos to Cloudinary,
 * generates a unique CC-YYYY-NNNN tracking ID, logs initial ComplaintHistory, and creates a Notification.
 */
async function createComplaint(body, files, user) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a valid object.');
  }

  const errors = [];
  const rawTitle = body.title;
  const rawCategory = body.category;
  const rawDescription = body.description;
  const rawAddress = body.address;

  if (typeof rawTitle !== 'string' || rawTitle.trim().length < 5 || rawTitle.trim().length > 140) {
    errors.push('Title is required and must be between 5 and 140 characters.');
  }
  if (typeof rawCategory !== 'string' || !WASTE_CATEGORIES.includes(rawCategory.trim())) {
    errors.push(`Category must be one of: ${WASTE_CATEGORIES.join(', ')}.`);
  }
  if (
    typeof rawDescription !== 'string' ||
    rawDescription.trim().length < 10 ||
    rawDescription.trim().length > 2000
  ) {
    errors.push('Description is required and must be between 10 and 2000 characters.');
  }
  if (typeof rawAddress !== 'string' || rawAddress.trim().length < 5 || rawAddress.trim().length > 300) {
    errors.push('Address is required and must be between 5 and 300 characters.');
  }

  // Reject any attempt to embed base64/data URIs or unsafe URLs inside MongoDB
  let providedBeforeUrls = [];
  if (body.beforeImages !== undefined) {
    if (!Array.isArray(body.beforeImages)) {
      errors.push('beforeImages must be uploaded as image files or an array of HTTPS image URLs.');
    } else if (body.beforeImages.length > 5) {
      errors.push('A complaint can include at most 5 before-cleaning images.');
    } else {
      for (const url of body.beforeImages) {
        if (typeof url !== 'string' || !SAFE_EXTERNAL_URL_REGEX.test(url.trim())) {
          errors.push('Only secure HTTPS image URLs are allowed. Upload raw image files via multipart/form-data.');
          break;
        }
        providedBeforeUrls.push(url.trim());
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed.', errors);
  }

  const location = parseLocation(body);
  const imageFiles = Array.isArray(files) ? files : [];

  if (imageFiles.length + providedBeforeUrls.length > 5) {
    throw new ApiError(400, 'A complaint can include at most 5 before-cleaning images.');
  }

  // Upload images BEFORE inserting MongoDB record so zero orphan records are created on failure
  const uploadedImages =
    imageFiles.length > 0
      ? await uploadFilesToCloudinary(imageFiles, 'cleanconnect/complaints/before')
      : [];

  const beforeImages = [
    ...providedBeforeUrls,
    ...uploadedImages.map((img) => img.secureUrl),
  ];

  let complaint;
  try {
    const complaintId = await generateTrackingId();

    complaint = await Complaint.create({
      complaintId,
      citizenId: user._id,
      title: rawTitle.trim(),
      category: rawCategory.trim(),
      description: rawDescription.trim(),
      address: rawAddress.trim(),
      location,
      beforeImages,
      status: 'submitted', // Always starts as submitted
      priority: 'medium', // Authority can raise/adjust priority during verification
    });

    await ComplaintHistory.create({
      complaintId: complaint._id,
      updatedBy: user._id,
      oldStatus: null,
      newStatus: 'submitted',
      remarks: 'Complaint submitted by citizen.',
    });

    await notifyComplaintStatusChange({
      citizenId: user._id,
      complaintObjectId: complaint._id,
      trackingId: complaint.complaintId,
      newStatus: 'submitted',
    });
  } catch (err) {
    // Clean up newly uploaded Cloudinary files if database creation failed
    await Promise.all(uploadedImages.map((img) => deleteImage(img.publicId)));
    throw err;
  }

  const history = await ComplaintHistory.find({ complaintId: complaint._id })
    .populate('updatedBy', 'name role')
    .sort({ updatedAt: 1 });

  return formatComplaintForViewer(complaint, user, history);
}

/**
 * Lists complaints strictly scoped to the requesting user's role and filters.
 */
async function listComplaints(query, user) {
  const filter = {};

  if (user.role === 'citizen') {
    filter.citizenId = user._id;
  } else if (user.role === 'staff') {
    const assignments = await Assignment.find({ staffId: user._id }).select('complaintId').lean();
    const assignedIds = assignments.map((a) => a.complaintId);
    filter._id = { $in: assignedIds };
  } else if (user.role === 'ngo') {
    filter.status = { $ne: 'rejected' };
  }
  // authority & admin can view all complaints within permitted jurisdiction (single municipality MVP)

  if (typeof query.status === 'string' && query.status.trim()) {
    const statusValue = query.status.trim();
    if (!COMPLAINT_STATUSES.includes(statusValue)) {
      throw new ApiError(400, `Invalid status filter "${statusValue}".`);
    }
    if (user.role === 'ngo' && statusValue === 'rejected') {
      return { complaints: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
    }
    filter.status = statusValue;
  }

  if (typeof query.category === 'string' && query.category.trim()) {
    const categoryValue = query.category.trim();
    if (!WASTE_CATEGORIES.includes(categoryValue)) {
      throw new ApiError(400, `Invalid category filter "${categoryValue}".`);
    }
    filter.category = categoryValue;
  }

  if (typeof query.priority === 'string' && query.priority.trim()) {
    const priorityValue = query.priority.trim();
    if (!COMPLAINT_PRIORITIES.includes(priorityValue)) {
      throw new ApiError(400, `Invalid priority filter "${priorityValue}".`);
    }
    filter.priority = priorityValue;
  }

  if (typeof query.search === 'string' && query.search.trim()) {
    const safePattern = new RegExp(escapeRegex(query.search.trim().slice(0, 100)), 'i');
    filter.$or = [{ complaintId: safePattern }, { title: safePattern }, { address: safePattern }];
  }

  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('citizenId', 'name mobile')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  return {
    complaints: complaints.map((item) => formatComplaintForViewer(item, user)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Returns full complaint details, status history, and authorized completion evidence.
 */
async function getComplaintById(id, user) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid complaint ID format.');
  }

  const complaint = await Complaint.findById(id).populate('citizenId', 'name mobile');
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  await ensureCanViewComplaint(complaint, user);

  const history = await ComplaintHistory.find({ complaintId: complaint._id })
    .populate('updatedBy', 'name role')
    .sort({ updatedAt: 1 });

  return formatComplaintForViewer(complaint, user, history);
}

/**
 * Public tracking lookup by unique CC-YYYY-NNNN ID — exposes only safe non-personal data.
 */
async function trackComplaintByTrackingId(rawTrackingId) {
  if (typeof rawTrackingId !== 'string') {
    throw new ApiError(400, 'Tracking ID is required.');
  }

  const trackingId = rawTrackingId.trim().toUpperCase();
  if (!TRACKING_ID_REGEX.test(trackingId)) {
    throw new ApiError(400, 'Invalid tracking ID format. Expected format: CC-YYYY-NNNN (e.g., CC-2026-0001).');
  }

  const complaint = await Complaint.findOne({ complaintId: trackingId });
  if (!complaint) {
    throw new ApiError(404, `No complaint found with tracking ID "${trackingId}".`);
  }

  const history = await ComplaintHistory.find({ complaintId: complaint._id })
    .select('oldStatus newStatus remarks updatedAt')
    .sort({ updatedAt: 1 });

  return formatPublicTrackingPayload(complaint, history);
}

/**
 * Authority verification endpoint handler: mark complaint under_review, verify, or reject (with reason).
 */
async function verifyComplaint(id, body, user) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid complaint ID format.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const rawDecision = body.decision;
  const decisionMap = {
    verify: 'verified',
    verified: 'verified',
    reject: 'rejected',
    rejected: 'rejected',
    under_review: 'under_review',
  };

  const nextStatus = typeof rawDecision === 'string' ? decisionMap[rawDecision.trim().toLowerCase()] : null;
  if (!nextStatus) {
    throw new ApiError(400, 'decision must be one of: "verify", "reject", or "under_review".');
  }

  const complaint = await Complaint.findById(id).populate('citizenId', 'name mobile');
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  assertValidStatusTransition(complaint.status, nextStatus, user.role);

  const remarks = typeof body.remarks === 'string' ? body.remarks.trim().slice(0, 500) : '';
  let rejectionReason = null;

  if (nextStatus === 'rejected') {
    if (typeof body.rejectionReason !== 'string' || body.rejectionReason.trim().length < 5) {
      throw new ApiError(400, 'A rejectionReason (at least 5 characters) is required when rejecting a complaint.');
    }
    rejectionReason = body.rejectionReason.trim().slice(0, 500);
  }

  if (body.priority !== undefined) {
    if (typeof body.priority !== 'string' || !COMPLAINT_PRIORITIES.includes(body.priority.trim())) {
      throw new ApiError(400, `Invalid priority. Allowed values: ${COMPLAINT_PRIORITIES.join(', ')}.`);
    }
    complaint.priority = body.priority.trim();
  }

  const oldStatus = complaint.status;
  complaint.status = nextStatus;
  complaint.rejectionReason = rejectionReason;
  complaint.verifiedBy = user._id;
  complaint.verifiedAt = new Date();
  await complaint.save();

  const historyRemarks =
    nextStatus === 'rejected'
      ? remarks || `Complaint rejected: ${rejectionReason}`
      : remarks || `Complaint marked as ${nextStatus.replace('_', ' ')} by ${user.role}.`;

  await ComplaintHistory.create({
    complaintId: complaint._id,
    updatedBy: user._id,
    oldStatus,
    newStatus: nextStatus,
    remarks: historyRemarks,
  });

  const citizenObjectId =
    complaint.citizenId && complaint.citizenId._id ? complaint.citizenId._id : complaint.citizenId;
  await notifyComplaintStatusChange({
    citizenId: citizenObjectId,
    complaintObjectId: complaint._id,
    trackingId: complaint.complaintId,
    newStatus: nextStatus,
    rejectionReason,
  });

  const history = await ComplaintHistory.find({ complaintId: complaint._id })
    .populate('updatedBy', 'name role')
    .sort({ updatedAt: 1 });

  return formatComplaintForViewer(complaint, user, history);
}

/**
 * Updates complaint status following the 8-state transition matrix and per-role permissions.
 */
async function updateComplaintStatus(id, body, user) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid complaint ID format.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const nextStatus = typeof body.status === 'string' ? body.status.trim() : '';
  if (!COMPLAINT_STATUSES.includes(nextStatus)) {
    throw new ApiError(400, `Invalid status. Allowed values: ${COMPLAINT_STATUSES.join(', ')}.`);
  }

  const complaint = await Complaint.findById(id).populate('citizenId', 'name mobile');
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  // Staff may update only complaints actively assigned to them
  if (user.role === 'staff') {
    const assignment = await Assignment.findOne({
      complaintId: complaint._id,
      staffId: user._id,
    })
      .select('_id')
      .lean();
    if (!assignment) {
      throw new ApiError(403, 'Access denied. You can only update complaints assigned to you.');
    }
  }

  assertValidStatusTransition(complaint.status, nextStatus, user.role);

  const remarks = typeof body.remarks === 'string' ? body.remarks.trim().slice(0, 500) : '';
  let rejectionReason = complaint.rejectionReason;

  if (nextStatus === 'rejected') {
    if (typeof body.rejectionReason !== 'string' || body.rejectionReason.trim().length < 5) {
      throw new ApiError(400, 'A rejectionReason (at least 5 characters) is required when rejecting a complaint.');
    }
    rejectionReason = body.rejectionReason.trim().slice(0, 500);
  }

  if (nextStatus === 'resolved' && (!Array.isArray(complaint.afterImages) || complaint.afterImages.length === 0)) {
    throw new ApiError(400, 'At least one after-cleaning photograph is required before resolving a complaint.');
  }

  const oldStatus = complaint.status;
  complaint.status = nextStatus;
  complaint.rejectionReason = nextStatus === 'rejected' ? rejectionReason : null;

  if (nextStatus === 'cleaning_completed') {
    complaint.completedAt = new Date();
    if (typeof body.completionRemarks === 'string') {
      complaint.completionRemarks = body.completionRemarks.trim().slice(0, 1000);
    }
  }

  await complaint.save();

  await ComplaintHistory.create({
    complaintId: complaint._id,
    updatedBy: user._id,
    oldStatus,
    newStatus: nextStatus,
    remarks: remarks || `Status updated from ${oldStatus} to ${nextStatus}.`,
  });

  const citizenObjectId =
    complaint.citizenId && complaint.citizenId._id ? complaint.citizenId._id : complaint.citizenId;
  await notifyComplaintStatusChange({
    citizenId: citizenObjectId,
    complaintObjectId: complaint._id,
    trackingId: complaint.complaintId,
    newStatus: nextStatus,
    rejectionReason: nextStatus === 'rejected' ? rejectionReason : null,
  });

  const history = await ComplaintHistory.find({ complaintId: complaint._id })
    .populate('updatedBy', 'name role')
    .sort({ updatedAt: 1 });

  return formatComplaintForViewer(complaint, user, history);
}

/**
 * Uploads additional before-cleaning or after-cleaning photos to separate Cloudinary folders
 * and separate arrays on the Complaint document.
 */
async function uploadComplaintImages(id, imageType, files, user, completionRemarks = '') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid complaint ID format.');
  }
  if (imageType !== 'before' && imageType !== 'after') {
    throw new ApiError(400, 'Image type must be "before" or "after".');
  }
  const imageFiles = Array.isArray(files) ? files : [];
  if (imageFiles.length === 0) {
    throw new ApiError(400, `Please attach at least one JPG or PNG image file.`);
  }

  const complaint = await Complaint.findById(id).populate('citizenId', 'name mobile');
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  const citizenId =
    complaint.citizenId && complaint.citizenId._id
      ? complaint.citizenId._id.toString()
      : String(complaint.citizenId);

  if (imageType === 'before') {
    if (user.role === 'citizen' && citizenId !== user._id.toString()) {
      throw new ApiError(403, 'Access denied. You can only upload images to your own complaint.');
    }
    if (user.role !== 'citizen' && user.role !== 'authority' && user.role !== 'admin') {
      throw new ApiError(403, 'You are not authorized to upload before-cleaning images.');
    }
    if (!['submitted', 'under_review'].includes(complaint.status)) {
      throw new ApiError(400, 'Before-cleaning images can only be added while status is submitted or under_review.');
    }
    if (complaint.beforeImages.length + imageFiles.length > 5) {
      throw new ApiError(400, 'A complaint can include at most 5 before-cleaning images.');
    }
  } else {
    if (!['staff', 'authority', 'admin'].includes(user.role)) {
      throw new ApiError(403, 'Only cleaning staff, authorities, or admins can upload after-cleaning photos.');
    }
    if (user.role === 'staff') {
      const assignment = await Assignment.findOne({
        complaintId: complaint._id,
        staffId: user._id,
      })
        .select('_id')
        .lean();
      if (!assignment) {
        throw new ApiError(403, 'Access denied. You can only upload completion evidence for assigned complaints.');
      }
    }
    if (complaint.afterImages.length + imageFiles.length > 5) {
      throw new ApiError(400, 'A complaint can include at most 5 after-cleaning images.');
    }
  }

  const folder =
    imageType === 'before' ? 'cleanconnect/complaints/before' : 'cleanconnect/complaints/after';
  const uploaded = await uploadFilesToCloudinary(imageFiles, folder);
  const newUrls = uploaded.map((item) => item.secureUrl);

  try {
    if (imageType === 'before') {
      complaint.beforeImages.push(...newUrls);
    } else {
      complaint.afterImages.push(...newUrls);
      if (typeof completionRemarks === 'string' && completionRemarks.trim()) {
        complaint.completionRemarks = completionRemarks.trim().slice(0, 1000);
      }
      if (!complaint.completedAt) {
        complaint.completedAt = new Date();
      }
    }
    await complaint.save();
  } catch (err) {
    await Promise.all(uploaded.map((item) => deleteImage(item.publicId)));
    throw err;
  }

  return formatComplaintForViewer(complaint, user);
}

/**
 * Authority completion verification:
 * Reviews after-cleaning evidence, either approving and resolving the complaint
 * or requesting rework (moving complaint and latest assignment back to in_progress).
 */
async function reviewCompletionEvidence(id, body, user) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid complaint ID format.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const rawDecision = typeof body.decision === 'string' ? body.decision.trim().toLowerCase() : '';
  if (rawDecision !== 'approve' && rawDecision !== 'rework') {
    throw new ApiError(400, 'decision must be either "approve" or "rework".');
  }

  const complaint = await Complaint.findById(id).populate('citizenId', 'name mobile');
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  if (complaint.status !== 'cleaning_completed') {
    throw new ApiError(
      400,
      `Completion review is only allowed when complaint status is "cleaning_completed". Current status is "${complaint.status}".`
    );
  }

  const remarks = typeof body.remarks === 'string' ? body.remarks.trim().slice(0, 500) : '';
  const nextStatus = rawDecision === 'approve' ? 'resolved' : 'in_progress';

  if (rawDecision === 'approve') {
    if (!Array.isArray(complaint.afterImages) || complaint.afterImages.length === 0) {
      throw new ApiError(
        400,
        'Cannot approve completion without at least one after-cleaning photograph.'
      );
    }
  } else if (remarks.length < 5) {
    throw new ApiError(
      400,
      'Verification remarks (at least 5 characters) are required when requesting rework.'
    );
  }

  assertValidStatusTransition(complaint.status, nextStatus, user.role);

  const oldStatus = complaint.status;
  complaint.status = nextStatus;
  complaint.verifiedBy = user._id;
  complaint.verifiedAt = new Date();
  await complaint.save();

  // Locate most recent assignment for staff notification / rework reopening
  const latestAssignment = await Assignment.findOne({ complaintId: complaint._id }).sort({
    assignedAt: -1,
  });

  if (rawDecision === 'rework' && latestAssignment && latestAssignment.status === 'completed') {
    latestAssignment.status = 'in_progress';
    latestAssignment.remarks = remarks;
    await latestAssignment.save();
  }

  const historyRemarks =
    rawDecision === 'approve'
      ? remarks || 'After-cleaning evidence approved and complaint resolved.'
      : `Rework requested: ${remarks}`;

  await ComplaintHistory.create({
    complaintId: complaint._id,
    updatedBy: user._id,
    oldStatus,
    newStatus: nextStatus,
    remarks: historyRemarks,
  });

  const citizenObjectId =
    complaint.citizenId && complaint.citizenId._id ? complaint.citizenId._id : complaint.citizenId;

  const notifications = [
    notifyComplaintStatusChange({
      citizenId: citizenObjectId,
      complaintObjectId: complaint._id,
      trackingId: complaint.complaintId,
      newStatus: nextStatus,
    }),
  ];

  if (latestAssignment && latestAssignment.staffId) {
    if (rawDecision === 'approve') {
      notifications.push(
        notifyStaffCompletionApproved({
          staffId: latestAssignment.staffId,
          complaintObjectId: complaint._id,
          trackingId: complaint.complaintId,
        })
      );
    } else {
      notifications.push(
        notifyStaffReworkRequested({
          staffId: latestAssignment.staffId,
          complaintObjectId: complaint._id,
          trackingId: complaint.complaintId,
          remarks,
        })
      );
    }
  }

  await Promise.all(notifications);

  const history = await ComplaintHistory.find({ complaintId: complaint._id })
    .populate('updatedBy', 'name role')
    .sort({ updatedAt: 1 });

  return formatComplaintForViewer(complaint, user, history);
}

module.exports = {
  generateTrackingId,
  createComplaint,
  listComplaints,
  getComplaintById,
  trackComplaintByTrackingId,
  verifyComplaint,
  updateComplaintStatus,
  uploadComplaintImages,
  reviewCompletionEvidence,
};
