import { Link } from 'react-router-dom';
import { PRIORITY_LEVELS, STATUS_STYLES } from '../../data/constants';
import { formatDateTime } from '../../utils/validation';

/**
 * Reusable responsive horizontal-scrolling complaints data table.
 * Supports row selection (Citizen Portal) and optional "View Details" links (My Complaints & Dashboard).
 */
export function ComplaintTable({
  complaints,
  selectedId,
  onSelect,
  showDetailsLink = false,
}) {
  if (!complaints || complaints.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-[#475569]">
        No complaints match the current filter.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full min-w-[740px] text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-[#475569]">
            <th className="px-4 py-3 whitespace-nowrap">Tracking ID</th>
            <th className="px-4 py-3">Complaint Title</th>
            <th className="px-4 py-3">Waste Category</th>
            <th className="px-4 py-3">Location</th>
            {!showDetailsLink && <th className="px-4 py-3 whitespace-nowrap">Priority</th>}
            <th className="px-4 py-3 whitespace-nowrap">Status</th>
            <th className="px-4 py-3 whitespace-nowrap text-right">Submission Date</th>
            {showDetailsLink && (
              <th className="px-4 py-3 whitespace-nowrap text-right">Action</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white text-xs">
          {complaints.map((item) => {
            const isSelected = selectedId === item.complaintId;
            const statusMeta = STATUS_STYLES[item.status] || STATUS_STYLES.submitted;
            const priorityMeta = PRIORITY_LEVELS[item.priority] || PRIORITY_LEVELS.medium;

            return (
              <tr
                key={item.id || item.complaintId}
                onClick={() => onSelect?.(item.complaintId)}
                className={`transition-colors ${onSelect ? 'cursor-pointer' : ''} ${
                  isSelected ? 'bg-[#F0FDFA]' : 'hover:bg-slate-50'
                }`}
              >
                <td className="px-4 py-3 font-mono font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                  {item.complaintId}
                </td>
                <td className="px-4 py-3 font-medium text-[#0F172A] max-w-[200px] truncate">
                  {item.title}
                </td>
                <td className="px-4 py-3 text-[#475569] max-w-[160px] truncate">
                  {item.category}
                </td>
                <td className="px-4 py-3 text-[#475569] max-w-[170px] truncate">
                  {item.address}
                </td>
                {!showDetailsLink && (
                  <td
                    className={`px-4 py-3 font-medium whitespace-nowrap ${priorityMeta.textClass}`}
                  >
                    {priorityMeta.label}
                  </td>
                )}
                <td className={`px-4 py-3 font-medium whitespace-nowrap ${statusMeta.textClass}`}>
                  {statusMeta.label}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#475569] tabular-nums whitespace-nowrap">
                  {formatDateTime(item.createdAt)}
                </td>
                {showDetailsLink && (
                  <td
                    className="px-4 py-3 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link
                      to={`/complaints/${encodeURIComponent(item.complaintId)}`}
                      className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F766E] hover:bg-[#F0FDFA] hover:border-[#99F6E4] transition-colors"
                    >
                      View Details
                    </Link>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
