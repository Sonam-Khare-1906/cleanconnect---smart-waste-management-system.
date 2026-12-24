import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Plus, Search } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { INPUT_CLASSES } from '../components/common/FormField';
import { ComplaintTable } from '../components/complaints/ComplaintTable';
import { LIFECYCLE_STATES, WASTE_CATEGORIES } from '../data/constants';
import { downloadComplaintsCsv } from '../utils/exportUtils';
import { useComplaints } from '../hooks/useComplaints';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  ...LIFECYCLE_STATES.map((state) => ({ id: state.key, label: state.label })),
];

/**
 * My Complaints listing page (/complaints).
 * Includes search by Tracking ID, all 8 lifecycle status filters (+ All),
 * category filter, CSV export, and View Details navigation on every row.
 */
export function MyComplaintsPage() {
  const { complaints } = useComplaints();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.complaintId.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQuery, statusFilter, categoryFilter]);

  const counts = useMemo(
    () => ({
      total: complaints.length,
      pending: complaints.filter((c) =>
        ['submitted', 'under_review', 'verified', 'assigned'].includes(c.status)
      ).length,
      inProgress: complaints.filter((c) =>
        ['in_progress', 'cleaning_completed'].includes(c.status)
      ).length,
      resolved: complaints.filter((c) => c.status === 'resolved').length,
    }),
    [complaints]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            My Complaints
          </h1>
          <p className="text-sm text-[#475569] tabular-nums">
            {counts.total} total · {counts.pending} pending · {counts.inProgress} in progress ·{' '}
            {counts.resolved} resolved
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            onClick={() => downloadComplaintsCsv(filtered)}
            disabled={filtered.length === 0}
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export CSV
          </Button>
          <Link to="/report">
            <Button variant="primary">
              <Plus className="w-4 h-4" aria-hidden="true" />
              Report Waste
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <div className="space-y-5">
          {/* Search + Category Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Tracking ID (e.g., CC-2026-0001)..."
                aria-label="Search complaints by tracking ID"
                className={`${INPUT_CLASSES} pl-9`}
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by waste category"
              className={`${INPUT_CLASSES} sm:w-auto sm:min-w-[230px]`}
            >
              <option value="all">All waste categories</option>
              {WASTE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* All 9 Status Filters (All + 8 Lifecycle States) */}
          <div className="overflow-x-auto pb-1">
            <div
              role="tablist"
              aria-label="Filter complaints by lifecycle status"
              className="inline-flex items-center rounded-lg bg-slate-100 p-1 gap-1 min-w-max"
            >
              {STATUS_FILTERS.map((tab) => {
                const isActive = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0F766E] text-white'
                        : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <ComplaintTable complaints={filtered} showDetailsLink />
        </div>
      </Card>
    </div>
  );
}
