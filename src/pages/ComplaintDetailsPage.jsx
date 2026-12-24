import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, MapPin, Search, UserCheck } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { StatusStepper } from '../components/common/StatusStepper';
import { EvidenceImage } from '../components/common/EvidenceImage';
import { CompletionEvidenceSection } from '../components/complaints/CompletionEvidenceSection';
import { PRIORITY_LEVELS, STATUS_STYLES } from '../data/constants';
import { copyTextToClipboard } from '../utils/exportUtils';
import { formatBytes, formatDateTime } from '../utils/validation';
import { useComplaints } from '../hooks/useComplaints';

/**
 * Full Complaint Details Page (/complaints/:complaintId).
 * Displays complete record metadata, before photo, assigned staff (when assigned),
 * status history, and Completion Evidence strictly when after-cleaning photos exist.
 */
export function ComplaintDetailsPage() {
  const { complaintId } = useParams();
  const { findComplaintByTrackingId } = useComplaints();
  const [copied, setCopied] = useState(false);

  const complaint = findComplaintByTrackingId(complaintId);

  if (!complaint) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <Card title="Complaint Not Found">
          <div className="space-y-4">
            <p className="text-sm text-[#475569]">
              No complaint record matches Tracking ID{' '}
              <span className="font-mono text-[#0F172A]">{complaintId}</span>.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/complaints">
                <Button variant="primary">Back to My Complaints</Button>
              </Link>
              <Link to="/track">
                <Button variant="secondary">Track Another ID</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const statusMeta = STATUS_STYLES[complaint.status] || STATUS_STYLES.submitted;
  const priorityMeta = PRIORITY_LEVELS[complaint.priority] || PRIORITY_LEVELS.medium;
  const beforeImage = complaint.beforeImages?.[0];
  const auditEntries = complaint.auditLog || [];

  const handleCopy = async () => {
    await copyTextToClipboard(complaint.complaintId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/complaints"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to My Complaints
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              {complaint.title}
            </h1>
          </div>
          <p className="text-xs text-[#475569] tabular-nums">
            <span className="font-mono font-semibold text-[#0F766E]">{complaint.complaintId}</span>
            <span aria-hidden="true"> · </span>
            <span className={`font-semibold ${statusMeta.textClass}`}>{statusMeta.label}</span>
            <span aria-hidden="true"> · </span>
            <span>Submitted {formatDateTime(complaint.createdAt)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            {copied ? 'Copied!' : 'Copy ID'}
          </Button>
          <Link to={`/track?id=${encodeURIComponent(complaint.complaintId)}`}>
            <Button variant="secondary" size="sm">
              <Search className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
              Track Lifecycle
            </Button>
          </Link>
        </div>
      </div>

      {/* 8-State Lifecycle Card */}
      <Card>
        <StatusStepper currentStatus={complaint.status} />
      </Card>

      {/* Core Metadata + Before Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <Card title="Complaint Details">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-[#475569]">Unique Tracking ID</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#0F172A] tabular-nums">
                  {complaint.complaintId}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#475569]">Current Status</dt>
                <dd className={`mt-0.5 font-semibold ${statusMeta.textClass}`}>
                  {statusMeta.label}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#475569]">Waste Category</dt>
                <dd className="mt-0.5 font-medium text-[#0F172A]">{complaint.category}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#475569]">Priority</dt>
                <dd className={`mt-0.5 font-semibold ${priorityMeta.textClass}`}>
                  {priorityMeta.label}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#475569]">Submission Date</dt>
                <dd className="mt-0.5 font-mono text-xs text-[#0F172A] tabular-nums">
                  {formatDateTime(complaint.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#475569]">Address / Landmark</dt>
                <dd className="mt-0.5 text-[#0F172A] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
                  <span>{complaint.address}</span>
                </dd>
                {complaint.location && (
                  <p className="mt-0.5 pl-5 font-mono text-[11px] text-[#475569] tabular-nums">
                    GPS: {complaint.location.latitude}, {complaint.location.longitude}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2 pt-3 border-t border-slate-100">
                <dt className="text-xs font-medium text-[#475569]">Problem Description</dt>
                <dd className="mt-1 text-sm text-[#0F172A] leading-relaxed">
                  {complaint.description}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Assigned Staff Info (only shown when assigned / authorized) */}
          {complaint.assignedStaff && (
            <Card title="Assigned Cleaning Staff">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0F766E] shrink-0">
                  <UserCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="space-y-0.5 text-sm">
                  <p className="font-semibold text-[#0F172A]">{complaint.assignedStaff.name}</p>
                  <p className="text-xs text-[#475569]">
                    {complaint.assignedStaff.team}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono">{complaint.assignedStaff.staffId}</span>
                  </p>
                  <p className="text-xs text-[#475569] tabular-nums">
                    Assigned on {formatDateTime(complaint.assignedStaff.assignedAt)}
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Before-Cleaning Photo */}
        <div className="lg:col-span-5">
          <Card
            title="Before-Cleaning Image"
            subtitle="Citizen-uploaded evidence stored separately from staff completion photos."
          >
            <div className="space-y-2.5">
              <EvidenceImage
                src={beforeImage?.url}
                alt={`Before-cleaning photograph for ${complaint.title}`}
                className="w-full h-64 rounded-lg object-cover border border-slate-200"
              />
              {beforeImage && (
                <p className="text-xs text-[#475569] tabular-nums">
                  {beforeImage.name} · {formatBytes(beforeImage.sizeBytes)}
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Completion Evidence — ONLY shown when afterImages & completionEvidence exist */}
      <CompletionEvidenceSection complaint={complaint} />

      {/* Full Status History */}
      <Card
        title="Status History"
        subtitle="Chronological record of every verified change to this complaint."
      >
        {auditEntries.length === 0 ? (
          <p className="text-xs text-[#475569]">No history recorded yet.</p>
        ) : (
          <ol className="divide-y divide-slate-200">
            {auditEntries.map((entry) => {
              const meta = STATUS_STYLES[entry.newStatus] || STATUS_STYLES.submitted;
              return (
                <li key={entry.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                    <span className="font-mono text-[#475569] tabular-nums">
                      {formatDateTime(entry.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[#0F172A] leading-relaxed">{entry.remarks}</p>
                  <p className="text-xs text-[#475569]">Updated by {entry.updatedBy}</p>
                </li>
              );
            })}
          </ol>
        )}
      </Card>
    </div>
  );
}
