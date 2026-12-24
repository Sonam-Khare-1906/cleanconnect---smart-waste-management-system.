import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  Plus,
  Search,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { ComplaintTable } from '../components/complaints/ComplaintTable';
import { STATUS_STYLES } from '../data/constants';
import { formatDateTime } from '../utils/validation';
import { useComplaints } from '../hooks/useComplaints';

/**
 * Citizen Dashboard (/dashboard)
 * Displays welcome message, live complaint statistics, recent complaints,
 * and chronological activity drawn from shared localStorage state.
 */
export function CitizenDashboardPage() {
  const { citizen, complaints, notifications, unreadCount } = useComplaints();

  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) =>
      ['submitted', 'under_review', 'verified', 'assigned'].includes(c.status)
    ).length;
    const inProgress = complaints.filter((c) =>
      ['in_progress', 'cleaning_completed'].includes(c.status)
    ).length;
    const resolved = complaints.filter((c) => c.status === 'resolved').length;

    return [
      {
        label: 'Total Complaints',
        value: total,
        hint: 'All submitted records',
        icon: ClipboardList,
        accentClass: 'text-[#0F172A]',
        iconBg: 'bg-slate-100 text-[#0F172A]',
      },
      {
        label: 'Pending Complaints',
        value: pending,
        hint: 'Submitted, reviewed, verified or assigned',
        icon: Clock,
        accentClass: 'text-sky-700',
        iconBg: 'bg-sky-50 text-sky-700',
      },
      {
        label: 'In Progress Complaints',
        value: inProgress,
        hint: 'Crew clearing or awaiting verification',
        icon: Loader2,
        accentClass: 'text-amber-700',
        iconBg: 'bg-amber-50 text-amber-700',
      },
      {
        label: 'Resolved Complaints',
        value: resolved,
        hint: 'Verified with closure confirmation',
        icon: CheckCircle2,
        accentClass: 'text-emerald-700',
        iconBg: 'bg-emerald-50 text-emerald-700',
      },
    ];
  }, [complaints]);

  const recentActivity = useMemo(() => {
    const entries = complaints.flatMap((complaint) =>
      (complaint.auditLog || []).map((entry) => ({
        ...entry,
        complaintId: complaint.complaintId,
        complaintTitle: complaint.title,
      }))
    );
    return entries
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 6);
  }, [complaints]);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#0F766E]">Citizen Dashboard</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Welcome back, {citizen.name}
          </h1>
          <p className="text-sm text-[#475569]">
            Monitor your submitted waste complaints, recent updates, and resolution status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/track">
            <Button variant="secondary">
              <Search className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              Track ID
            </Button>
          </Link>
          <Link to="/report">
            <Button variant="primary">
              <Plus className="w-4 h-4" aria-hidden="true" />
              Report Waste
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <section
              key={stat.label}
              className="surface-card surface-card-interactive rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#475569]">{stat.label}</p>
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.iconBg}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <div>
                <p className={`text-3xl font-bold font-mono tabular-nums ${stat.accentClass}`}>
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-[#475569]">{stat.hint}</p>
              </div>
            </section>
          );
        })}
      </div>

      {/* Recent Complaints + Recent Activity Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <Card
            title="Recent Complaints"
            subtitle="Newly submitted reports appear here automatically from shared local storage."
            action={
              <Link
                to="/complaints"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            }
          >
            <ComplaintTable complaints={complaints.slice(0, 5)} showDetailsLink />
          </Card>
        </div>

        <div className="xl:col-span-4">
          <Card
            title="Recent Complaint Activity"
            subtitle={
              unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
                : `${notifications.length} total notifications`
            }
            action={
              <Link
                to="/notifications"
                className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
              >
                Notifications
              </Link>
            }
          >
            {recentActivity.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#475569]">No recent activity yet.</p>
            ) : (
              <ol className="divide-y divide-slate-200">
                {recentActivity.map((item) => {
                  const statusMeta = STATUS_STYLES[item.newStatus] || STATUS_STYLES.submitted;
                  return (
                    <li key={`${item.complaintId}-${item.id}`} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <Link
                          to={`/complaints/${item.complaintId}`}
                          className="font-mono font-semibold text-[#0F766E] hover:underline tabular-nums"
                        >
                          {item.complaintId}
                        </Link>
                        <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                          {formatDateTime(item.updatedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-[#0F172A] leading-snug">
                        <span className={`font-semibold ${statusMeta.textClass}`}>
                          {statusMeta.label}:
                        </span>{' '}
                        {item.remarks}
                      </p>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
