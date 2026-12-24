import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { INPUT_CLASSES } from '../components/common/FormField';
import { StatusStepper } from '../components/common/StatusStepper';
import { ComplaintSummaryCards } from '../components/complaints/ComplaintSummaryCards';
import { CompletionEvidenceSection } from '../components/complaints/CompletionEvidenceSection';
import { EvidenceImage } from '../components/common/EvidenceImage';
import { STATUS_STYLES } from '../data/constants';
import { formatDateTime } from '../utils/validation';
import { useComplaints } from '../hooks/useComplaints';

/**
 * Complaint Tracking Page (/track, supports ?id=CC-2026-0001).
 * Displays the complete 8-state lifecycle, details, status history, and
 * Completion Evidence strictly when after-cleaning photos exist.
 */
export function TrackComplaintPage() {
  const { complaints, findComplaintByTrackingId } = useComplaints();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || 'CC-2026-0001';

  const [query, setQuery] = useState(initialId);
  const [result, setResult] = useState(() => findComplaintByTrackingId(initialId));
  const [searched, setSearched] = useState(true);

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) {
      setQuery(paramId);
      setResult(findComplaintByTrackingId(paramId));
      setSearched(true);
    }
  }, [searchParams, findComplaintByTrackingId]);

  const handleLookup = (event) => {
    event.preventDefault();
    const cleaned = query.trim().toUpperCase();
    setQuery(cleaned);
    setResult(findComplaintByTrackingId(cleaned));
    setSearched(true);
    if (cleaned) {
      setSearchParams({ id: cleaned });
    }
  };

  const handleQuickSelect = (id) => {
    setQuery(id);
    setResult(findComplaintByTrackingId(id));
    setSearched(true);
    setSearchParams({ id });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          Track Complaint Status
        </h1>
        <p className="text-sm text-[#475569]">
          Enter your unique Tracking ID (such as CC-2026-0001) to view its complete 8-state
          lifecycle and status history.
        </p>
      </div>

      <Card>
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Tracking ID (e.g., CC-2026-0001)"
              aria-label="Tracking ID"
              className={`${INPUT_CLASSES} pl-9 font-mono`}
            />
          </div>
          <Button type="submit">Track ID</Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#475569]">
          <span>Sample Tracking IDs:</span>
          {complaints.slice(0, 5).map((item) => {
            const statusMeta = STATUS_STYLES[item.status] || STATUS_STYLES.submitted;
            return (
              <button
                key={item.complaintId}
                type="button"
                onClick={() => handleQuickSelect(item.complaintId)}
                className="font-mono text-[#0F766E] hover:text-[#115E59] hover:underline cursor-pointer"
              >
                {item.complaintId}{' '}
                <span className="font-sans text-[#475569]">({statusMeta.label})</span>
              </button>
            );
          })}
        </div>
      </Card>

      {searched && !result && (
        <Card>
          <div className="py-8 text-center space-y-1">
            <p className="text-sm font-semibold text-[#0F172A]">
              No complaint found for &ldquo;{query}&rdquo;
            </p>
            <p className="text-xs text-[#475569]">
              Double-check the format (CC-YYYY-NNNN) or click one of the sample IDs above.
            </p>
          </div>
        </Card>
      )}

      {result && (
        <div className="space-y-6">
          <Card
            title={result.title}
            subtitle={`Submitted on ${formatDateTime(result.createdAt)} · ${result.address}`}
            action={
              <Link
                to={`/complaints/${encodeURIComponent(result.complaintId)}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
              >
                Full details
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          >
            <div className="space-y-6">
              <ComplaintSummaryCards complaint={result} showBanner={false} />
              <StatusStepper currentStatus={result.status} />

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2 border-t border-slate-200">
                <div className="md:col-span-5 space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#0F172A]">Before-Cleaning Photo</h3>
                  <EvidenceImage
                    src={result.beforeImages?.[0]?.url}
                    alt={result.title}
                    className="w-full h-48"
                  />
                  <p className="text-xs text-[#475569] leading-relaxed">{result.description}</p>
                </div>

                <div className="md:col-span-7 space-y-3">
                  <h3 className="text-sm font-semibold text-[#0F172A]">Status Audit History</h3>
                  <ol className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                    {(result.auditLog || []).map((entry) => {
                      const meta = STATUS_STYLES[entry.newStatus] || STATUS_STYLES.submitted;
                      return (
                        <li key={entry.id} className="p-4 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                            <span className="font-mono text-[#475569] tabular-nums">
                              {formatDateTime(entry.updatedAt)}
                            </span>
                          </div>
                          <p className="text-xs text-[#0F172A] leading-relaxed">{entry.remarks}</p>
                          <p className="text-[11px] text-[#475569]">Updated by {entry.updatedBy}</p>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
          </Card>

          {/* Completion Evidence — strictly hidden if mock record has no after-cleaning photo */}
          <CompletionEvidenceSection complaint={result} />
        </div>
      )}
    </div>
  );
}
