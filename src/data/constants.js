/**
 * CleanConnect Domain Constants
 * Directly aligned with SRS v1.0 (Sections 3, 4, 4.1, and 9).
 */

// FR-03 & Section 4.1: All 6 required waste categories
export const WASTE_CATEGORIES = [
  'Roadside Garbage',
  'Water Body Pollution',
  'Residential Waste',
  'Public Dustbin Overflow',
  'Industrial Waste',
  'Other Waste-Related Problems',
];

// FR-07: Complete 8-state complaint lifecycle
export const LIFECYCLE_STATES = [
  {
    key: 'submitted',
    step: 1,
    label: 'Submitted',
    description: 'Complaint received with unique tracking ID and initial evidence.',
  },
  {
    key: 'under_review',
    step: 2,
    label: 'Under Review',
    description: 'Municipal authority is reviewing location, category, and photo.',
  },
  {
    key: 'verified',
    step: 3,
    label: 'Verified',
    description: 'Report confirmed valid and approved for cleanup dispatch.',
  },
  {
    key: 'assigned',
    step: 4,
    label: 'Assigned',
    description: 'Assigned to a municipal cleaning staff member with target date.',
  },
  {
    key: 'in_progress',
    step: 5,
    label: 'In Progress',
    description: 'Field crew accepted the task and started on-site cleaning.',
  },
  {
    key: 'cleaning_completed',
    step: 6,
    label: 'Cleaning Completed',
    description: 'After-cleaning photo evidence uploaded for final review.',
  },
  {
    key: 'resolved',
    step: 7,
    label: 'Resolved',
    description: 'Authority verified completion evidence and closed the complaint.',
  },
  {
    key: 'rejected',
    step: 8,
    label: 'Rejected',
    description: 'Marked invalid or duplicate with an explicit documented reason.',
  },
];

// Active linear progression shown in the 7-step tracker bar
export const ACTIVE_STEPPER_STATES = LIFECYCLE_STATES.slice(0, 7);

export const PRIORITY_LEVELS = {
  low: { label: 'Low', textClass: 'text-slate-600' },
  medium: { label: 'Medium', textClass: 'text-amber-700' },
  high: { label: 'High', textClass: 'text-red-700' },
};

export const STATUS_STYLES = {
  submitted: { label: 'Submitted', textClass: 'text-sky-700', dotClass: 'bg-sky-600' },
  under_review: { label: 'Under Review', textClass: 'text-sky-700', dotClass: 'bg-sky-600' },
  verified: { label: 'Verified', textClass: 'text-teal-700', dotClass: 'bg-teal-600' },
  assigned: { label: 'Assigned', textClass: 'text-indigo-700', dotClass: 'bg-indigo-600' },
  in_progress: { label: 'In Progress', textClass: 'text-amber-700', dotClass: 'bg-amber-600' },
  cleaning_completed: {
    label: 'Cleaning Completed',
    textClass: 'text-emerald-700',
    dotClass: 'bg-emerald-600',
  },
  resolved: { label: 'Resolved', textClass: 'text-emerald-700', dotClass: 'bg-emerald-600' },
  rejected: { label: 'Rejected', textClass: 'text-red-700', dotClass: 'bg-red-600' },
};

// SRS Section 3: System Roles (foundation for future RBAC dashboards)
export const USER_ROLES = [
  {
    id: 'citizen',
    title: 'Citizen',
    summary: 'Register, submit waste complaints with photos, track IDs, and view completion proof.',
    status: 'Active in Phase 1',
  },
  {
    id: 'authority',
    title: 'Municipal Authority',
    summary: 'Review complaints in jurisdiction, verify or reject with reason, and assign cleaning staff.',
    status: 'Planned Module',
  },
  {
    id: 'staff',
    title: 'Cleaning Staff',
    summary: 'View assigned tasks, update field progress, and upload after-cleaning photos.',
    status: 'Planned Module',
  },
  {
    id: 'ngo',
    title: 'NGO Partner',
    summary: 'Monitor authorized cleanliness drives and coordinate community waste initiatives.',
    status: 'Planned Module',
  },
  {
    id: 'admin',
    title: 'Administrator',
    summary: 'Manage user accounts, roles, waste categories, and city-wide complaint analytics.',
    status: 'Planned Module',
  },
];

// Upload constraints from UI Specification
export const PHOTO_RULES = {
  maxSizeBytes: 5 * 1024 * 1024, // 5 MB
  allowedTypes: ['image/jpeg', 'image/png'],
  allowedExtensionsLabel: 'JPG or PNG',
};

// Submission pipeline steps displayed during the loading state (mock local simulation)
export const PIPELINE_STAGES = [
  { id: 1, label: 'Validating fields & checking image format (JPG/PNG <= 5 MB)' },
  { id: 2, label: 'Preparing local before-cleaning photo preview (mock upload)' },
  { id: 3, label: 'Generating unique Tracking ID & saving record to browser storage' },
  { id: 4, label: 'Logging initial audit history & in-app notification' },
];

// SRS Section 9: Planned backend REST endpoints (for future API wiring)
export const API_ENDPOINTS = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    me: '/api/auth/me',
  },
  complaints: {
    list: '/api/complaints',
    create: '/api/complaints',
    detail: (id) => `/api/complaints/${id}`,
    track: (trackingId) => `/api/complaints/track/${trackingId}`,
    status: (id) => `/api/complaints/${id}/status`,
    images: (id) => `/api/complaints/${id}/images`,
  },
  notifications: {
    list: '/api/notifications',
    markRead: (id) => `/api/notifications/${id}/read`,
  },
};

export const CURRENT_CITIZEN = {
  id: 'USER001',
  name: 'Rahul Patil',
  initials: 'RP',
  role: 'citizen',
  ward: 'Ward 14',
};
