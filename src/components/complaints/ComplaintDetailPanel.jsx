import { STATUS_STYLES } from '../../data/constants';
import { formatBytes, formatDateTime } from '../../utils/validation';
import { EvidenceImage } from '../common/EvidenceImage';

/**
 * Displays the selected complaint's before-cleaning photo evidence,
 * full chronological audit history, and latest notification.
 */
export function ComplaintDetailPanel({ complaint, notification }) {
  if (!complaint) return null;

  const beforeImage = complaint.beforeImages?.[0];
  const auditEntries = complaint.auditLog || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
      {/* Photo Evidence */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Photo Evidence (&ldquo;Before&rdquo; Upload)
        </h3>
        <div className="flex flex-col sm:flex-row gap-3.5 items-start">
          <EvidenceImage
            src={beforeImage?.url}
            alt={`Before-cleaning photo for ${complaint.title}`}
            className="w-full sm:w-36 h-28 shrink-0"
          />
          <div className="min-w-0 space-y-1.5">
            <p className="text-sm font-semibold text-[#0F172A]">{complaint.title}</p>
            <p className="text-xs text-[#475569] leading-relaxed">{complaint.description}</p>
            <p className="text-[11px] text-[#0F766E] font-medium tabular-nums">
              {beforeImage
                ? `${beforeImage.name} · ${formatBytes(beforeImage.sizeBytes)} · Local preview`
                : 'No photograph attached'}
            </p>
            <p className="text-[11px] text-[#475569]">
              Stored separately from municipal staff &ldquo;After&rdquo; completion photos.
            </p>
          </div>
        </div>
      </div>

      {/* Full Complaint Audit History & Latest Notification */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">Complaint Audit History</h3>
          <span className="text-[11px] text-[#475569] tabular-nums">
            {auditEntries.length} {auditEntries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {auditEntries.length > 0 ? (
          <ol className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/50 max-h-52 overflow-y-auto">
            {auditEntries.map((entry) => {
              const meta = STATUS_STYLES[entry.newStatus] || STATUS_STYLES.submitted;
              return (
                <li key={entry.id} className="p-3 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                    <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                      {formatDateTime(entry.updatedAt)}
                    </span>
                  </div>
                  <p className="text-[#0F172A] leading-snug">{entry.remarks}</p>
                  <p className="text-[11px] text-[#475569]">Updated by {entry.updatedBy}</p>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="text-xs text-[#475569]">No audit log entries recorded yet.</p>
        )}

        {notification && (
          <p className="text-xs text-[#0F172A] leading-relaxed pt-1">
            <span className="font-semibold text-[#0F766E]">Notification:</span>{' '}
            {notification.message}
          </p>
        )}
      </div>
    </div>
  );
}
