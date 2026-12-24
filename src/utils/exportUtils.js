/**
 * Export & Clipboard Utilities
 * Supports Copy ID, Copy JSON, and CSV download without external packages.
 */

export async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return ok;
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadComplaintsCsv(complaints, filename = 'cleanconnect-complaints.csv') {
  const headers = [
    'Tracking ID',
    'Title',
    'Category',
    'Address',
    'Latitude',
    'Longitude',
    'Priority',
    'Status',
    'Created At',
  ];

  const rows = complaints.map((item) => [
    item.complaintId,
    item.title,
    item.category,
    item.address,
    item.location?.latitude ?? '',
    item.location?.longitude ?? '',
    item.priority,
    item.status,
    item.createdAt,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
