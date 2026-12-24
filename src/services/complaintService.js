import { SAMPLE_COMPLAINTS, SAMPLE_NOTIFICATIONS } from '../data/sampleComplaints';
import { CURRENT_CITIZEN } from '../data/constants';
import { generateTrackingId, parseCoordinates } from '../utils/validation';

/**
 * Reusable Complaint Data Service (Mock localStorage Implementation)
 * NOTE: No live Express server, MongoDB database, or Cloudinary upload runs yet.
 * Keep all storage access isolated here so switching to REST APIs later only
 * requires updating these methods to call `apiClient` + `API_ENDPOINTS`.
 */

const STORAGE_KEYS = {
  complaints: 'cleanconnect_complaints_v4',
  notifications: 'cleanconnect_notifications_v4',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors (e.g., very large base64 images)
  }
}

export function loadComplaints() {
  return readStorage(STORAGE_KEYS.complaints, SAMPLE_COMPLAINTS);
}

export function saveComplaints(complaints) {
  writeStorage(STORAGE_KEYS.complaints, complaints);
}

export function loadNotifications() {
  return readStorage(STORAGE_KEYS.notifications, SAMPLE_NOTIFICATIONS);
}

export function saveNotifications(notifications) {
  writeStorage(STORAGE_KEYS.notifications, notifications);
}

export function resetMockData() {
  try {
    localStorage.removeItem(STORAGE_KEYS.complaints);
    localStorage.removeItem(STORAGE_KEYS.notifications);
  } catch {
    // Ignore storage errors
  }
  return {
    complaints: SAMPLE_COMPLAINTS,
    notifications: SAMPLE_NOTIFICATIONS,
  };
}

export function buildComplaintRecord(formValues, existingComplaints, actor = CURRENT_CITIZEN) {
  const complaintId = generateTrackingId(existingComplaints);
  const now = new Date().toISOString();
  const parsedLocation = parseCoordinates(formValues.coordinates);

  const normalizedCategory = (formValues.category || '').toLowerCase();
  const inferredPriority = formValues.enableAiTag
    ? normalizedCategory === 'water body pollution' ||
      normalizedCategory === 'public dustbin overflow'
      ? 'high'
      : 'medium'
    : 'medium';

  const priorityNote = formValues.enableAiTag
    ? `Suggested priority: ${inferredPriority === 'high' ? 'High' : 'Medium'} (mock fallback-safe)`
    : 'Default priority assigned';

  const citizenName = actor?.name || CURRENT_CITIZEN.name;
  const citizenId = actor?.id || CURRENT_CITIZEN.id;

  return {
    id: `COMPLAINT-${Date.now()}`,
    complaintId,
    citizenId,
    title: formValues.title.trim(),
    category: formValues.category,
    description: formValues.description.trim(),
    address: formValues.address.trim(),
    location: parsedLocation,
    beforeImages: formValues.photo
      ? [
          {
            name: formValues.photo.name,
            sizeBytes: formValues.photo.sizeBytes,
            url: formValues.photo.url,
          },
        ]
      : [],
    afterImages: [],
    assignedStaff: null,
    completionEvidence: null,
    status: 'submitted',
    priority: inferredPriority,
    priorityNote,
    createdAt: now,
    auditLog: [
      {
        id: `HIST-${Date.now()}`,
        oldStatus: null,
        newStatus: 'submitted',
        updatedBy: `${citizenName} (Citizen)`,
        remarks:
          'Complaint validated, local before-cleaning preview attached, and Tracking ID generated (mock storage).',
        updatedAt: now,
      },
    ],
  };
}

export function buildNotificationRecord(complaint, actor = CURRENT_CITIZEN) {
  return {
    id: `NOTIF-${Date.now()}`,
    userId: actor?.id || CURRENT_CITIZEN.id,
    complaintId: complaint.complaintId,
    type: 'submitted',
    title: 'Complaint Submitted',
    message: `Complaint ${complaint.complaintId} ("${complaint.title}") saved locally in mock storage.`,
    isRead: false,
    createdAt: complaint.createdAt,
  };
}

/**
 * Future-ready async repository interface mirroring planned Express REST endpoints.
 */
export const complaintService = {
  async getAll() {
    return loadComplaints();
  },
  async getByTrackingId(trackingId) {
    const normalized = (trackingId || '').trim().toUpperCase();
    return loadComplaints().find((item) => item.complaintId.toUpperCase() === normalized) || null;
  },
  async create(formValues, actor) {
    const existing = loadComplaints();
    const record = buildComplaintRecord(formValues, existing, actor);
    const updated = [record, ...existing];
    saveComplaints(updated);
    return record;
  },
};
