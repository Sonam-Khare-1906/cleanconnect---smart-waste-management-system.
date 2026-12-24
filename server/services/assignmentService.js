const mongoose = require('mongoose');
const {
  Assignment,
  Complaint,
  ComplaintHistory,
  User,
} = require('../models');
const {
  ASSIGNMENT_STATUSES,
  ACTIVE_ASSIGNMENT_STATUSES,
} = require('../utils/constants');
const {
  notifyComplaintStatusChange,
  notifyStaffAssignment,
  notifyAuthorityCompletionReady,
} = require('./notificationService');
const ApiError = require('../utils/ApiError');

const ASSIGNMENT_TRANSITIONS = Object.freeze({
  assigned: Object.freeze(['accepted', 'in_progress', 'cancelled']),
  accepted: Object.freeze(['in_progress', 'cancelled']),
  in_progress: Object.freeze(['completed', 'cancelled']),
  completed: Object.freeze([]),
  cancelled: Object.freeze([]),
});

function formatAssignment(doc) {
  const a = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: a._id.toString(),
    status: a.status,
    assignedAt: a.assignedAt || null,
    remarks: a.remarks || '',
    complaint:
      a.complaintId && typeof a.complaintId === 'object' && a.complaintId.complaintId
        ? {
            id: a.complaintId._id.toString(),
            complaintId: a.complaintId.complaintId,
            title: a.complaintId.title,
            category: a.complaintId.category,
            description: a.complaintId.description,
            address: a.complaintId.address,
            location: a.complaintId.location || null,
            beforeImages: a.complaintId.beforeImages || [],
            afterImages: a.complaintId.afterImages || [],
            completionRemarks: a.complaintId.completionRemarks || '',
            status: a.complaintId.status,
            priority: a.complaintId.priority,
            submittedAt: a.complaintId.createdAt || null,
          }
        : { id: a.complaintId ? a.complaintId.toString() : null },
    staff:
      a.staffId && typeof a.staffId === 'object' && a.staffId.name
        ? { id: a.staffId._id.toString(), name: a.staffId.name, role: a.staffId.role }
        : { id: a.staffId ? a.staffId.toString() : null },
    assignedBy:
      a.assignedBy && typeof a.assignedBy === 'object' && a.assignedBy.name
        ? { id: a.assignedBy._id.toString(), name: a.assignedBy.name, role: a.assignedBy.role }
        : { id: a.assignedBy ? a.assignedBy.toString() : null },
    createdAt: a.createdAt || null,
    updatedAt: a.updatedAt || null,
  };
}

/**
 * Assigns a verified complaint to an active cleaning staff member (authority/admin only).
 */
async function createAssignment(body, authorityUser) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const { complaintId, staffId } = body;
  const remarks = typeof body.remarks === 'string' ? body.remarks.trim().slice(0, 500) : '';

  if (typeof complaintId !== 'string' || !mongoose.Types.ObjectId.isValid(complaintId)) {
    throw new ApiError(400, 'A valid complaintId is required.');
  }
  if (typeof staffId !== 'string' || !mongoose.Types.ObjectId.isValid(staffId)) {
    throw new ApiError(400, 'A valid staffId is required.');
  }

  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  if (complaint.status !== 'verified') {
    throw new ApiError(
      400,
      `Only verified complaints can be assigned. Current status is "${complaint.status}".`
    );
  }

  const staff = await User.findById(staffId).select('-passwordHash');
  if (!staff) {
    throw new ApiError(404, 'Cleaning staff account not found.');
  }
  if (staff.role !== 'staff') {
    throw new ApiError(400, 'Tasks can only be assigned to users with the "staff" role.');
  }
  if (!staff.isActive) {
    throw new ApiError(400, 'Cannot assign a task to an inactive staff account.');
  }

  const existingActive = await Assignment.findOne({
    complaintId: complaint._id,
    status: { $in: ACTIVE_ASSIGNMENT_STATUSES },
  })
    .select('_id')
    .lean();

  if (existingActive) {
    throw new ApiError(409, 'This complaint already has an active cleaning assignment.');
  }

  const assignment = await Assignment.create({
    complaintId: complaint._id,
    staffId: staff._id,
    assignedBy: authorityUser._id,
    assignedAt: new Date(),
    status: 'assigned',
    remarks,
  });

  const oldStatus = complaint.status;
  complaint.status = 'assigned';
  await complaint.save();

  await ComplaintHistory.create({
    complaintId: complaint._id,
    updatedBy: authorityUser._id,
    oldStatus,
    newStatus: 'assigned',
    remarks: remarks || `Assigned to cleaning staff ${staff.name}.`,
  });

  await Promise.all([
    notifyStaffAssignment({
      staffId: staff._id,
      complaintObjectId: complaint._id,
      trackingId: complaint.complaintId,
      address: complaint.address,
    }),
    notifyComplaintStatusChange({
      citizenId: complaint.citizenId,
      complaintObjectId: complaint._id,
      trackingId: complaint.complaintId,
      newStatus: 'assigned',
    }),
  ]);

  const populated = await Assignment.findById(assignment._id)
    .populate('complaintId', 'complaintId title category description address location beforeImages afterImages completionRemarks status priority createdAt')
    .populate('staffId', 'name role')
    .populate('assignedBy', 'name role');

  return formatAssignment(populated || assignment);
}

/**
 * Lists tasks assigned strictly to the authenticated cleaning staff member.
 */
async function getMyAssignedTasks(query, staffUser) {
  const filter = { staffId: staffUser._id };

  if (typeof query.status === 'string' && query.status.trim()) {
    const statusValue = query.status.trim();
    if (!ASSIGNMENT_STATUSES.includes(statusValue)) {
      throw new ApiError(400, `Invalid status filter "${statusValue}".`);
    }
    filter.status = statusValue;
  }

  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Assignment.find(filter)
      .populate(
        'complaintId',
        'complaintId title category description address location beforeImages afterImages completionRemarks status priority createdAt'
      )
      .populate('staffId', 'name role')
      .populate('assignedBy', 'name role')
      .sort({ assignedAt: -1 })
      .skip(skip)
      .limit(limit),
    Assignment.countDocuments(filter),
  ]);

  return {
    tasks: tasks.map(formatAssignment),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/**
 * Updates assignment progress and synchronizes the linked Complaint status, history, and notifications.
 */
async function updateAssignment(assignmentId, body, user) {
  if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
    throw new ApiError(400, 'Invalid assignment ID format.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'Request body must be a valid JSON object.');
  }

  const nextStatus = typeof body.status === 'string' ? body.status.trim() : '';
  if (!ASSIGNMENT_STATUSES.includes(nextStatus)) {
    throw new ApiError(400, `Invalid assignment status. Allowed values: ${ASSIGNMENT_STATUSES.join(', ')}.`);
  }

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    throw new ApiError(404, 'Assignment not found.');
  }

  const isAssignedStaff = assignment.staffId.toString() === user._id.toString();
  const isAuthorityOrAdmin = user.role === 'authority' || user.role === 'admin';

  if (user.role === 'staff' && !isAssignedStaff) {
    throw new ApiError(403, 'Access denied. You can only update your own assigned tasks.');
  }

  if (nextStatus === 'cancelled' && !isAuthorityOrAdmin) {
    throw new ApiError(403, 'Only municipal authority or admin can cancel an assignment.');
  }
  if (['accepted', 'in_progress', 'completed'].includes(nextStatus) && user.role === 'authority') {
    throw new ApiError(403, 'Only assigned cleaning staff or admin can update task progress.');
  }

  if (assignment.status === nextStatus) {
    throw new ApiError(400, `Assignment is already in "${nextStatus}" status.`);
  }

  const allowedNext = ASSIGNMENT_TRANSITIONS[assignment.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid assignment transition from "${assignment.status}" to "${nextStatus}".`
    );
  }

  const complaint = await Complaint.findById(assignment.complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Linked complaint not found.');
  }

  const remarks = typeof body.remarks === 'string' ? body.remarks.trim().slice(0, 500) : '';
  const completionRemarks =
    typeof body.completionRemarks === 'string' ? body.completionRemarks.trim().slice(0, 1000) : '';

  assignment.status = nextStatus;
  if (remarks) {
    assignment.remarks = remarks;
  }
  await assignment.save();

  const oldComplaintStatus = complaint.status;

  if (nextStatus === 'in_progress' && complaint.status !== 'in_progress') {
    complaint.status = 'in_progress';
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      updatedBy: user._id,
      oldStatus: oldComplaintStatus,
      newStatus: 'in_progress',
      remarks: remarks || 'Cleaning staff started work on site.',
    });

    await notifyComplaintStatusChange({
      citizenId: complaint.citizenId,
      complaintObjectId: complaint._id,
      trackingId: complaint.complaintId,
      newStatus: 'in_progress',
    });
  } else if (nextStatus === 'completed') {
    complaint.status = 'cleaning_completed';
    complaint.completedAt = new Date();
    if (completionRemarks || remarks) {
      complaint.completionRemarks = completionRemarks || remarks;
    }
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      updatedBy: user._id,
      oldStatus: oldComplaintStatus,
      newStatus: 'cleaning_completed',
      remarks: completionRemarks || remarks || 'Cleaning completed and submitted for review.',
    });

    await Promise.all([
      notifyComplaintStatusChange({
        citizenId: complaint.citizenId,
        complaintObjectId: complaint._id,
        trackingId: complaint.complaintId,
        newStatus: 'cleaning_completed',
      }),
      notifyAuthorityCompletionReady({
        authorityId: assignment.assignedBy,
        complaintObjectId: complaint._id,
        trackingId: complaint.complaintId,
      }),
    ]);
  } else if (nextStatus === 'cancelled') {
    complaint.status = 'verified';
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      updatedBy: user._id,
      oldStatus: oldComplaintStatus,
      newStatus: 'verified',
      remarks: remarks || 'Assignment cancelled; complaint returned to verified queue.',
    });

    await notifyComplaintStatusChange({
      citizenId: complaint.citizenId,
      complaintObjectId: complaint._id,
      trackingId: complaint.complaintId,
      newStatus: 'verified',
    });
  }

  const populated = await Assignment.findById(assignment._id)
    .populate(
      'complaintId',
      'complaintId title category description address location beforeImages afterImages completionRemarks status priority createdAt'
    )
    .populate('staffId', 'name role')
    .populate('assignedBy', 'name role');

  return formatAssignment(populated || assignment);
}

module.exports = {
  createAssignment,
  getMyAssignedTasks,
  updateAssignment,
};
