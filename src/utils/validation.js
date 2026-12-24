import { PHOTO_RULES } from '../data/constants';

/**
 * Validates an uploaded image file against CleanConnect rules (JPG/PNG, <= 5 MB).
 */
export function validatePhotoFile(file) {
  if (!file) {
    return 'Please attach a "Before" evidence photograph (JPG or PNG).';
  }
  if (!PHOTO_RULES.allowedTypes.includes(file.type)) {
    return 'Unsupported file type. Please choose a JPG or PNG image.';
  }
  if (file.size > PHOTO_RULES.maxSizeBytes) {
    return 'File is larger than 5 MB. Please upload a smaller image.';
  }
  return null;
}

/**
 * Validates the Citizen Complaint form without clearing user input.
 * Returns an object keyed by field name. Empty object means valid.
 */
export function validateComplaintForm(values) {
  const errors = {};

  const title = (values.title || '').trim();
  if (!title) {
    errors.title = 'Complaint title is required.';
  } else if (title.length < 5) {
    errors.title = 'Enter at least 5 characters so crews understand the issue.';
  }

  if (!values.category) {
    errors.category = 'Please select one of the 6 waste categories.';
  }

  const address = (values.address || '').trim();
  if (!address) {
    errors.address = 'Street address or nearby landmark is required.';
  }

  const description = (values.description || '').trim();
  if (!description) {
    errors.description = 'Please describe the waste issue and any hazard.';
  } else if (description.length < 15) {
    errors.description = 'Add a little more detail (minimum 15 characters).';
  }

  if (values.coordinates && values.coordinates.trim()) {
    const parsed = parseCoordinates(values.coordinates);
    if (!parsed) {
      errors.coordinates = 'Use format "latitude, longitude" (e.g., 18.5204, 73.8567).';
    }
  }

  if (!values.photo) {
    errors.photo = 'A "Before" evidence photo (JPG or PNG, max 5 MB) is required.';
  }

  return errors;
}

/**
 * Parses a "lat, lng" string into a numeric object or returns null.
 */
export function parseCoordinates(input) {
  if (!input || !input.trim()) return null;
  const parts = input.split(',').map((p) => Number(p.trim()));
  if (parts.length !== 2 || parts.some((n) => Number.isNaN(n))) return null;
  const [latitude, longitude] = parts;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return null;
  }
  return {
    latitude: Number(latitude.toFixed(4)),
    longitude: Number(longitude.toFixed(4)),
  };
}

/**
 * Generates the next unique tracking ID (CC-YYYY-NNNN).
 */
export function generateTrackingId(existingComplaints) {
  const year = new Date().getFullYear();
  const maxNumber = existingComplaints.reduce((max, item) => {
    const parts = (item.complaintId || '').split('-');
    const num = Number(parts[2]);
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  const next = String(maxNumber + 1).padStart(4, '0');
  return `CC-${year}-${next}`;
}

export function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}
