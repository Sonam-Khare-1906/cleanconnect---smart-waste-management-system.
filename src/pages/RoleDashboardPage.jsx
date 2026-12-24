import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { ComplaintTable } from '../components/complaints/ComplaintTable';
import { ComplaintDetailPanel } from '../components/complaints/ComplaintDetailPanel';
import { ROLE_META } from '../data/mockUsers';
import { useAuth } from '../hooks/useAuth';
import { useComplaints } from '../hooks/useComplaints';

const ROLE_COPY = {
  authority: {
    heading: 'Municipal Authority Dashboard',
    subtitle: 'Review complaints in your jurisdiction, verify reports, and monitor cleanup progress.',
    note: 'Interactive verification and staff assignment APIs will be wired in the Authority module.',
  },
  staff: {
    heading: 'Cleaning Staff Tasks',
    subtitle: 'View assigned locations, review before-evidence photos, and track active field tasks.',
    note: 'Task status update and after-cleaning photo upload workflows will be wired in the Staff module.',
  },
  ngo: {
    heading: 'NGO Partner Overview',
    subtitle: 'Monitor authorized cleanliness activities without exposing private citizen contact details.',
    note: 'NGO-authorized drives and partner reporting will connect once backend scoping is live.',
  },
  admin: {
    heading: 'Administrator Overview',
    subtitle: 'Monitor city-wide complaint statistics, registered demo users, and role structure.',
    note: 'User role management and category configuration APIs will be connected in the Admin module.',
  },
};

/**
 * Shared role-scoped dashboard foundation for Authority, Staff, NGO, and Admin logins.
 */
export function RoleDashboardPage({ role }) {
  const { currentUser, users } = useAuth();
  const { complaints, notifications } = useComplaints();
  const [selectedId, setSelectedId] = useState(complaints[0]?.complaintId || null);

  const info = ROLE_COPY[role] || ROLE_COPY.authority;
  const roleMeta = ROLE_META[role];

  const scopedComplaints =
    role === 'staff'
      ? complaints.filter((c) => ['assigned', 'in_progress', 'verified'].includes(c.status))
      : role === 'ngo'
      ? complaints.filter((c) => ['verified', 'in_progress', 'resolved'].includes(c.status))
      : complaints;

  const activeComplaint =
    scopedComplaints.find((c) => c.complaintId === selectedId) || scopedComplaints[0] || null;

  const stats = [
    { label: 'Total Records', value: complaints.length },
    {
      label: 'Pending Review',
      value: complaints.filter((c) => ['submitted', 'under_review'].includes(c.status)).length,
    },
    {
      label: 'Active / In Progress',
      value: complaints.filter((c) => ['verified', 'assigned', 'in_progress'].includes(c.status))
        .length,
    },
    {
      label: role === 'admin' ? 'Demo Users' : 'Resolved',
      value:
        role === 'admin'
          ? users.length
          : complaints.filter((c) => c.status === 'resolved').length,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#0F766E]">
            {roleMeta?.label || role} · Demo Session ({currentUser?.name})
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            {info.heading}
          </h1>
          <p className="text-sm text-[#475569]">{info.subtitle}</p>
        </div>

        <Link to="/track">
          <Button variant="secondary">Track Any ID</Button>
        </Link>
      </div>

      {/* Summary Metrics Band */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {stats.map((stat) => (
          <div key={stat.label} className="p-5 space-y-1">
            <p className="text-xs font-medium text-[#475569]">{stat.label}</p>
            <p className="text-2xl font-bold text-[#0F172A] font-mono tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <Card
        title="Complaint Records Preview"
        subtitle={info.note}
      >
        <div className="space-y-6">
          <ComplaintTable
            complaints={scopedComplaints}
            selectedId={activeComplaint?.complaintId}
            onSelect={setSelectedId}
          />

          {activeComplaint && (
            <ComplaintDetailPanel
              complaint={activeComplaint}
              notification={notifications.find((n) => n.complaintId === activeComplaint.complaintId)}
            />
          )}
        </div>
      </Card>
    </div>
  );
}
