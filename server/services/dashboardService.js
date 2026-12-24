const { User, Complaint, Assignment } = require('../models');

/**
 * Admin Dashboard: system-wide user, complaint, and category metrics.
 */
async function getAdminDashboard() {
  const [
    totalUsers,
    totalComplaints,
    pendingComplaints,
    verifiedComplaints,
    assignedComplaints,
    inProgressComplaints,
    cleaningCompletedComplaints,
    resolvedComplaints,
    rejectedComplaints,
  ] = await Promise.all([
    User.countDocuments({}),
    Complaint.countDocuments({}),
    Complaint.countDocuments({ status: { $in: ['submitted', 'under_review'] } }),
    Complaint.countDocuments({ status: 'verified' }),
    Complaint.countDocuments({ status: 'assigned' }),
    Complaint.countDocuments({ status: 'in_progress' }),
    Complaint.countDocuments({ status: 'cleaning_completed' }),
    Complaint.countDocuments({ status: 'resolved' }),
    Complaint.countDocuments({ status: 'rejected' }),
  ]);

  return {
    totalUsers,
    totalComplaints,
    pendingComplaints,
    verifiedComplaints,
    assignedComplaints,
    inProgressComplaints,
    cleaningCompletedComplaints,
    resolvedComplaints,
    rejectedComplaints,
  };
}

/**
 * Authority Dashboard: verification, assignment, completion review, and resolution counts.
 */
async function getAuthorityDashboard() {
  const [
    newComplaints,
    pendingVerification,
    verifiedComplaints,
    assignedTasks,
    cleaningCompleted,
    resolvedComplaints,
    rejectedComplaints,
  ] = await Promise.all([
    Complaint.countDocuments({ status: 'submitted' }),
    Complaint.countDocuments({ status: { $in: ['submitted', 'under_review'] } }),
    Complaint.countDocuments({ status: 'verified' }),
    Complaint.countDocuments({ status: { $in: ['assigned', 'in_progress'] } }),
    Complaint.countDocuments({ status: 'cleaning_completed' }),
    Complaint.countDocuments({ status: 'resolved' }),
    Complaint.countDocuments({ status: 'rejected' }),
  ]);

  return {
    newComplaints,
    pendingVerification,
    verifiedComplaints,
    assignedTasks,
    cleaningCompleted,
    resolvedComplaints,
    rejectedComplaints,
  };
}

/**
 * Staff Dashboard: personal task counts scoped strictly to the logged-in staff member.
 */
async function getStaffDashboard(staffUser) {
  const staffFilter = { staffId: staffUser._id };

  const [totalAssignedTasks, pendingTasks, inProgressTasks, completedTasks] = await Promise.all([
    Assignment.countDocuments({ ...staffFilter, status: { $ne: 'cancelled' } }),
    Assignment.countDocuments({ ...staffFilter, status: { $in: ['assigned', 'accepted'] } }),
    Assignment.countDocuments({ ...staffFilter, status: 'in_progress' }),
    Assignment.countDocuments({ ...staffFilter, status: 'completed' }),
  ]);

  return {
    totalAssignedTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
  };
}

module.exports = {
  getAdminDashboard,
  getAuthorityDashboard,
  getStaffDashboard,
};
