import { CheckCircle2, Copy, Download } from 'lucide-react';
import { useState } from 'react';
import { PRIORITY_LEVELS, STATUS_STYLES } from '../../data/constants';
import { copyTextToClipboard, downloadComplaintsCsv } from '../../utils/exportUtils';
import { formatDateTime } from '../../utils/validation';
import { Button } from '../common/Button';

/**
 * Populated confirmation banner + 3-column summary metrics grid.
 * Uses honest mock-storage messaging (no live Cloudinary/MongoDB claims).
 */
export function ComplaintSummaryCards({ complaint, allComplaints, showBanner = true }) {
  const [feedback, setFeedback] = useState('');

  if (!complaint) return null;

  const statusMeta = STATUS_STYLES[complaint.status] || STATUS_STYLES.submitted;
  const priorityMeta = PRIORITY_LEVELS[complaint.priority] || PRIORITY_LEVELS.medium;

  const handleCopyId = async () => {
    await copyTextToClipboard(complaint.complaintId);
    setFeedback(`Copied ${complaint.complaintId} to clipboard.`);
    setTimeout(() => setFeedback(''), 2400);
  };

  const handleCopyJson = async () => {
    await copyTextToClipboard(JSON.stringify(complaint, null, 2));
    setFeedback('Copied complaint JSON to clipboard.');
    setTimeout(() => setFeedback(''), 2400);
  };

  const handleExportCsv = () => {
    downloadComplaintsCsv(allComplaints || [complaint]);
    setFeedback('Exported complaints CSV file.');
    setTimeout(() => setFeedback(''), 2400);
  };

  return (
    <div className="space-y-5">
      {showBanner && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-[#99F6E4] bg-[#F0FDFA] px-4 py-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0F172A] truncate">
                Complaint Registered ·{' '}
                <span className="font-mono tabular-nums">{complaint.complaintId}</span>
              </p>
              <p className="text-xs text-[#475569] mt-0.5">
                {feedback || 'Saved locally in browser storage (mock backend mode) with notification logged.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={handleCopyId}>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copy ID
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCopyJson}>
              Copy JSON
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export CSV
            </Button>
          </div>
        </div>
      )}

      {/* Clean 3-column summary band divided by subtle hairlines */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/70">
        <div className="p-4 space-y-1">
          <p className="text-[11px] font-medium text-[#475569]">Tracking &amp; Status</p>
          <p className="text-sm font-semibold text-[#0F172A] font-mono tabular-nums">
            {complaint.complaintId}
          </p>
          <p className="text-xs text-[#475569] tabular-nums">
            <span className={`font-medium ${statusMeta.textClass}`}>{statusMeta.label}</span>
            <span aria-hidden="true"> · </span>
            <span>{formatDateTime(complaint.createdAt)}</span>
          </p>
        </div>

        <div className="p-4 space-y-1">
          <p className="text-[11px] font-medium text-[#475569]">Category &amp; Priority</p>
          <p className="text-sm font-semibold text-[#0F172A]">{complaint.category}</p>
          <p className="text-xs text-[#475569]">
            <span className={`font-medium ${priorityMeta.textClass}`}>
              {priorityMeta.label} priority
            </span>
            {complaint.priorityNote && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{complaint.priorityNote}</span>
              </>
            )}
          </p>
        </div>

        <div className="p-4 space-y-1">
          <p className="text-[11px] font-medium text-[#475569]">Reported Location</p>
          <p className="text-sm font-semibold text-[#0F172A]">{complaint.address}</p>
          <p className="text-xs text-[#475569] font-mono tabular-nums">
            {complaint.location
              ? `${complaint.location.latitude}, ${complaint.location.longitude}`
              : 'Coordinates not provided'}
          </p>
        </div>
      </div>
    </div>
  );
}
