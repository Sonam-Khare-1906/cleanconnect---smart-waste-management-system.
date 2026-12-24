import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Shield,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { LIFECYCLE_STATES, STATUS_STYLES, WASTE_CATEGORIES } from '../data/constants';
import { ROLE_META } from '../data/mockUsers';
import { formatDateTime } from '../utils/validation';
import { useAuth } from '../hooks/useAuth';
import { useComplaints } from '../hooks/useComplaints';

const MANAGEMENT_TABS = [
  { id: 'users', label: 'User Management' },
  { id: 'complaints', label: 'Complaint Management' },
  { id: 'roles', label: 'Role Management' },
  { id: 'analytics', label: 'Basic Analytics' },
  { id: 'activity', label: 'Activity Monitoring' },
];

function maskMobile(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '');
  if (digits.length < 4) return '—';
  return `XXXXXX${digits.slice(-4)}`;
}

/**
 * MODULE 4: Admin Dashboard (/admin)
 * Displays 8 summary KPIs and 5 interactive management sections:
 * User Management, Complaint Management, Role Management, Basic Analytics, and Activity Monitoring.
 */
export function AdminDashboardPage() {
  const { currentUser, users, updateUserRole } = useAuth();
  const { complaints, toggleNgoAuthorization, resetComplaintsToSample } = useComplaints();

  const [activeTab, setActiveTab] = useState('users');
  const [roleFeedback, setRoleFeedback] = useState({ type: '', text: '' });

  const stats = useMemo(
    () => [
      { label: 'Total Users', value: users.length, icon: Users, tone: 'text-[#0F172A]' },
      {
        label: 'Total Citizens',
        value: users.filter((u) => u.role === 'citizen').length,
        icon: UserCheck,
        tone: 'text-[#0F766E]',
      },
      {
        label: 'Total Authorities',
        value: users.filter((u) => u.role === 'authority').length,
        icon: Shield,
        tone: 'text-indigo-700',
      },
      {
        label: 'Total Cleaning Staff',
        value: users.filter((u) => u.role === 'staff').length,
        icon: Wrench,
        tone: 'text-sky-700',
      },
      {
        label: 'Total NGOs',
        value: users.filter((u) => u.role === 'ngo').length,
        icon: Users,
        tone: 'text-teal-700',
      },
      {
        label: 'Total Complaints',
        value: complaints.length,
        icon: ClipboardList,
        tone: 'text-[#0F172A]',
      },
      {
        label: 'Resolved Complaints',
        value: complaints.filter((c) => c.status === 'resolved').length,
        icon: CheckCircle2,
        tone: 'text-emerald-700',
      },
      {
        label: 'Pending Complaints',
        value: complaints.filter((c) => !['resolved', 'rejected'].includes(c.status)).length,
        icon: Clock,
        tone: 'text-amber-700',
      },
    ],
    [users, complaints]
  );

  const categoryBreakdown = useMemo(() => {
    const max = Math.max(1, complaints.length);
    return WASTE_CATEGORIES.map((category) => {
      const count = complaints.filter((c) => c.category === category).length;
      return { label: category, count, pct: Math.round((count / max) * 100) };
    });
  }, [complaints]);

  const statusBreakdown = useMemo(() => {
    const max = Math.max(1, complaints.length);
    return LIFECYCLE_STATES.map((state) => {
      const count = complaints.filter((c) => c.status === state.key).length;
      return { label: state.label, count, pct: Math.round((count / max) * 100) };
    });
  }, [complaints]);

  const activityFeed = useMemo(() => {
    return complaints
      .flatMap((c) =>
        (c.auditLog || []).map((entry) => ({
          ...entry,
          complaintId: c.complaintId,
        }))
      )
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [complaints]);

  const handleRoleChange = (userId, nextRole) => {
    const result = updateUserRole(userId, nextRole);
    if (!result.ok) {
      setRoleFeedback({ type: 'error', text: result.error });
    } else {
      setRoleFeedback({
        type: 'success',
        text: `Updated user role to ${ROLE_META[nextRole]?.label || nextRole}.`,
      });
    }
    setTimeout(() => setRoleFeedback({ type: '', text: '' }), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#0F766E]">
            Administrator · {currentUser?.name} (Demo)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Admin Dashboard
          </h1>
          <p className="text-sm text-[#475569]">
            Manage users, roles, complaints, basic analytics, and system-wide audit activity.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={resetComplaintsToSample}>
          Reset Demo Data
        </Button>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <section
              key={stat.label}
              className="surface-card surface-card-interactive rounded-2xl p-4.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#475569]">{stat.label}</p>
                <Icon className={`w-4 h-4 shrink-0 ${stat.tone}`} aria-hidden="true" />
              </div>
              <p className={`text-2xl font-bold font-mono tabular-nums ${stat.tone}`}>
                {stat.value}
              </p>
            </section>
          );
        })}
      </div>

      {/* Management Section Tabs */}
      <div className="overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Admin management sections"
          className="inline-flex items-center rounded-lg bg-slate-100 p-1 gap-1 min-w-max"
        >
          {MANAGEMENT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {roleFeedback.text && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
            roleFeedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
          }`}
        >
          {roleFeedback.text}
        </div>
      )}

      {/* Tab 1: User Management */}
      {activeTab === 'users' && (
        <Card
          title="User Management"
          subtitle="Mobile numbers are masked for privacy. All records reflect local demo accounts."
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-[#475569]">
                  <th className="px-4 py-3">User ID</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Masked Mobile</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Ward / Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-xs">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-[#475569]">{user.id}</td>
                    <td className="px-4 py-3 font-medium text-[#0F172A]">{user.name}</td>
                    <td className="px-4 py-3 font-mono text-[#475569] tabular-nums">
                      {maskMobile(user.mobile)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0F766E]">
                      {ROLE_META[user.role]?.label || user.role}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{user.ward || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 2: Complaint Management */}
      {activeTab === 'complaints' && (
        <Card
          title="Complaint Management"
          subtitle="Oversee all complaints, toggle NGO visibility, and inspect full details."
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-[#475569]">
                  <th className="px-4 py-3">Complaint ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">NGO Access</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-xs">
                {complaints.map((item) => {
                  const statusMeta = STATUS_STYLES[item.status] || STATUS_STYLES.submitted;
                  return (
                    <tr key={item.complaintId} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-medium text-[#0F172A] tabular-nums">
                        {item.complaintId}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#0F172A]">{item.title}</td>
                      <td className="px-4 py-3 text-[#475569]">{item.category}</td>
                      <td className={`px-4 py-3 font-medium ${statusMeta.textClass}`}>
                        {statusMeta.label}
                      </td>
                      <td className="px-4 py-3">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#475569]">
                          <input
                            type="checkbox"
                            checked={Boolean(item.ngoAuthorized)}
                            onChange={(e) =>
                              toggleNgoAuthorization(
                                item.complaintId,
                                e.target.checked,
                                `${currentUser?.name || 'Admin'} (Admin)`
                              )
                            }
                            className="h-4 w-4 accent-[#0F766E]"
                          />
                          <span>{item.ngoAuthorized ? 'Authorized' : 'Private'}</span>
                        </label>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/complaints/${encodeURIComponent(item.complaintId)}`}
                          className="text-[#0F766E] font-medium hover:underline"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 3: Role Management */}
      {activeTab === 'roles' && (
        <Card
          title="Role Management (Demo)"
          subtitle="Assign demo roles across accounts. Real RBAC enforcement must always run on the backend server."
        >
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[600px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-[#475569]">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Ward / Unit</th>
                  <th className="px-4 py-3">Current Role</th>
                  <th className="px-4 py-3 text-right">Assign Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-xs">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-[#0F172A]">{user.name}</td>
                    <td className="px-4 py-3 text-[#475569]">{user.ward || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-[#0F766E]">
                      {ROLE_META[user.role]?.label || user.role}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        aria-label={`Change role for ${user.name}`}
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
                      >
                        {Object.values(ROLE_META).map((role) => (
                          <option key={role.id} value={role.id}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab 4: Basic Analytics */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Complaints by Waste Category" subtitle="Live count from local records.">
            <ul className="space-y-3.5">
              {categoryBreakdown.map((item) => (
                <li key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">{item.label}</span>
                    <span className="font-mono text-[#475569] tabular-nums">{item.count}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Complaints by Lifecycle Status" subtitle="Across all 8 SRS workflow stages.">
            <ul className="space-y-3.5">
              {statusBreakdown.map((item) => (
                <li key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">{item.label}</span>
                    <span className="font-mono text-[#475569] tabular-nums">{item.count}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-slate-700 rounded-full transition-all duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* Tab 5: Activity Monitoring */}
      {activeTab === 'activity' && (
        <Card
          title="System Activity Monitoring"
          subtitle="Chronological audit trail aggregated across all complaints."
        >
          <ol className="divide-y divide-slate-200 max-h-[420px] overflow-y-auto">
            {activityFeed.map((entry) => {
              const meta = STATUS_STYLES[entry.newStatus] || STATUS_STYLES.submitted;
              return (
                <li key={`${entry.complaintId}-${entry.id}`} className="py-3 first:pt-0 last:pb-0 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/complaints/${encodeURIComponent(entry.complaintId)}`}
                        className="font-mono font-semibold text-[#0F766E] hover:underline"
                      >
                        {entry.complaintId}
                      </Link>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                      {formatDateTime(entry.updatedAt)}
                    </span>
                  </div>
                  <p className="text-[#0F172A]">{entry.remarks}</p>
                  <p className="text-[11px] text-[#475569]">Actor: {entry.updatedBy}</p>
                </li>
              );
            })}
          </ol>
        </Card>
      )}
    </div>
  );
}
