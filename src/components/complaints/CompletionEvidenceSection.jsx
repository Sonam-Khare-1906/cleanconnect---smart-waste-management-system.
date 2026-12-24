import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Card } from '../common/Card';
import { EvidenceImage } from '../common/EvidenceImage';
import { BeforeAfterSlider } from '../common/BeforeAfterSlider';
import { formatDateTime } from '../../utils/validation';

/**
 * Reusable Completion Evidence section (SRS FR-08).
 * Strictly returns null unless after-cleaning photo evidence exists in mock data.
 * Features a clean Side-by-Side / Compare Slider toggle.
 */
export function CompletionEvidenceSection({ complaint }) {
  const [viewMode, setViewMode] = useState('slider'); // 'slider' | 'grid'
  const afterImage = complaint?.afterImages?.[0];
  const evidence = complaint?.completionEvidence;

  if (!afterImage || !evidence) {
    return null;
  }

  const beforeImage = complaint?.beforeImages?.[0];

  return (
    <Card
      title="Completion Evidence (Before & After)"
      subtitle="Before-cleaning and after-cleaning photographs are stored separately for transparent verification."
      action={
        <div className="flex items-center gap-3">
          {beforeImage?.url && (
            <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 gap-0.5">
              {[
                { id: 'slider', label: 'Slider' },
                { id: 'grid', label: 'Side-by-Side' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    viewMode === tab.id
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {evidence.authorityVerificationStatus || 'Verified'}
          </span>
        </div>
      }
    >
      <div className="space-y-5">
        {viewMode === 'slider' && beforeImage?.url ? (
          <BeforeAfterSlider
            beforeSrc={beforeImage.url}
            afterSrc={afterImage.url}
            beforeLabel="Before Cleaning"
            afterLabel="After Cleaning"
            alt={complaint.title}
            className="h-[280px] sm:h-[360px]"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#475569]">Before Cleaning Photo</p>
              <EvidenceImage
                src={beforeImage?.url}
                alt={`Before cleaning photo for ${complaint.title}`}
                className="w-full h-56 rounded-xl object-cover border border-slate-200"
              />
              <p className="text-[11px] text-[#475569] tabular-nums">
                Submitted {formatDateTime(complaint.createdAt)}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#0F766E]">After Cleaning Photo</p>
              <EvidenceImage
                src={afterImage.url}
                alt={`After cleaning photo for ${complaint.title}`}
                className="w-full h-56 rounded-xl object-cover border border-slate-200"
              />
              <p className="text-[11px] text-[#475569] tabular-nums">
                Completed {formatDateTime(evidence.completedAt)}
              </p>
            </div>
          </div>
        )}

        <dl className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70">
          <div className="p-4 space-y-1">
            <dt className="text-[11px] font-medium text-[#475569]">Completion Date</dt>
            <dd className="text-sm font-semibold text-[#0F172A] font-mono tabular-nums">
              {formatDateTime(evidence.completedAt)}
            </dd>
          </div>

          <div className="p-4 space-y-1">
            <dt className="text-[11px] font-medium text-[#475569]">Cleaning Remarks</dt>
            <dd className="text-xs text-[#0F172A] leading-relaxed">{evidence.remarks}</dd>
          </div>

          <div className="p-4 space-y-1">
            <dt className="text-[11px] font-medium text-[#475569]">
              Authority Verification Status
            </dt>
            <dd className="text-sm font-semibold text-emerald-700">
              {evidence.authorityVerificationStatus}
            </dd>
            {evidence.verifiedBy && (
              <p className="text-[11px] text-[#475569]">{evidence.verifiedBy}</p>
            )}
          </div>
        </dl>
      </div>
    </Card>
  );
}
