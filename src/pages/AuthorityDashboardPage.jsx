import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Loader2,
  Search,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField, INPUT_CLASSES } from '../components/common/FormField';
import { StatusStepper } from '../components/common/StatusStepper';
import { EvidenceImage } from '../components/common/EvidenceImage';
import { CompletionEvidenceSection } from '../components/complaints/CompletionEvidenceSection';
import { LIFECYCLE_STATES, PRIORITY_LEVELS, STATUS_STYLES } from '../data/constants';
import { formatBytes, formatDateTime } from '../utils/validation';
import { useAuth } from '../hooks/useAuth';
import { useComplaints } from '../hooks/useComplaints';

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  ...LIFECYCLE_STATES.map((s) => ({ id: s.key, label: s.label })),
];

/**
 * MODULE 1: Municipal Authority Dashboard (/authority)
 * Full review workbench: verify, reject with reason, assign cleaning staff,
 * monitor progress, review after-cleaning photo, approve/resolve, and authorize NGO access.
 */
export function AuthorityDashboardPage() {
  const { currentUser, users } = useAuth();
  const {
    complaints,
    verifyComplaint,
    rejectComplaint,
    assignStaffToComplaint,
    approveAndResolveComplaint,
    toggleNgoAuthorization,
  } = useComplaints();

  const staffUsers = useMemo(() => users.filter((u) => u.role === 'staff'), [users]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(complaints[0]?.complaintId || null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [selectedStaffId, setSelectedStaffId] = useState(staffUsers[0]?.id || '');
  const [actionMessage, setActionMessage] = useState('');

  const actorName = `${currentUser?.name || 'Authority Officer'} (Authority)`;

  const stats = useMemo(
    () => [
      { label: 'Total Complaints', value: complaints.length, icon: ClipboardList, tone: 'text-[#0F172A]' },
      {
        label: 'Pending Verification',
        value: complaints.filter((c) => ['submitted', 'under_review'].includes(c.status)).length,
        icon: Clock,
        tone: 'text-sky-700',
      },
      {
        label: 'Verified Complaints',
        value: complaints.filter((c) => c.status === 'verified').length,
        icon: ClipboardCheck,
        tone: 'text-teal-700',
      },
      {
        label: 'Assigned Complaints',
        value: complaints.filter((c) => c.status === 'assigned').length,
        icon: UserPlus,
        tone: 'text-indigo-700',
      },
      {
        label: 'In Progress',
        value: complaints.filter((c) => ['in_progress', 'cleaning_completed'].includes(c.status))
          .length,
        icon: Loader2,
        tone: 'text-amber-700',
      },
      {
        label: 'Resolved Complaints',
        value: complaints.filter((c) => c.status === 'resolved').length,
        icon: CheckCircle2,
        tone: 'text-emerald-700',
      },
    ],
    [complaints]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.complaintId.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        (item.citizenName || '').toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQuery, statusFilter]);

  const activeComplaint =
    complaints.find((item) => item.complaintId === selectedId) || filtered[0] || complaints[0] || null;

  const showToast = (msg) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(''), 3000);
  };

  const handleVerify = () => {
    if (!activeComplaint) return;
    verifyComplaint(activeComplaint.complaintId, actorName);
    showToast(`${activeComplaint.complaintId} verified and ready for staff assignment.`);
  };

  const handleReject = () => {
    if (!activeComplaint) return;
    if (rejectReason.trim().length < 5) {
      setRejectError('Provide a short rejection reason (minimum 5 characters).');
      return;
    }
    setRejectError('');
    rejectComplaint(activeComplaint.complaintId, rejectReason, actorName);
    setRejectReason('');
    showToast(`${activeComplaint.complaintId} rejected with documented reason.`);
  };

  const handleAssign = () => {
    if (!activeComplaint) return;
    const staff = staffUsers.find((u) => u.id === selectedStaffId) || staffUsers[0];
    if (!staff) return;
    assignStaffToComplaint(activeComplaint.complaintId, staff, actorName);
    showToast(`Assigned ${activeComplaint.complaintId} to ${staff.name}.`);
  };

  const handleResolve = () => {
    if (!activeComplaint) return;
    approveAndResolveComplaint(activeComplaint.complaintId, actorName);
    showToast(`${activeComplaint.complaintId} approved and marked Resolved.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#0F766E]">
            Municipal Authority · {currentUser?.ward || 'Jurisdiction'} (Demo)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Municipal Authority Dashboard
          </h1>
          <p className="text-sm text-[#475569]">
            Review complaints, verify or reject with reason, assign cleaning staff, and approve
            after-cleaning photo evidence.
          </p>
        </div>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <section
              key={stat.label}
              className="surface-card surface-card-interactive rounded-2xl p-4.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-[11px] font-medium text-[#475569] leading-tight">{stat.label}</p>
                <Icon className={`w-4 h-4 shrink-0 ${stat.tone}`} aria-hidden="true" />
              </div>
              <p className={`text-2xl font-bold font-mono tabular-nums ${stat.tone}`}>
                {stat.value}
              </p>
            </section>
          );
        })}
      </div>

      {actionMessage && (
        <div
          role="status"
          className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] px-4 py-2.5 text-xs font-medium text-[#0F766E]"
        >
          {actionMessage}
        </div>
      )}

      {/* All Complaints Table */}
      <Card
        title="All Complaints"
        subtitle="Select any complaint to review photos and execute authority actions."
      >
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, citizen, title, or location..."
                aria-label="Search authority complaints"
                className={`${INPUT_CLASSES} pl-9`}
              />
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="inline-flex items-center rounded-lg bg-slate-100 p-1 gap-1 min-w-max">
              {STATUS_FILTERS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-[#0F766E] text-white'
                      : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-[#475569]">
                  <th className="px-4 py-3 whitespace-nowrap">Complaint ID</th>
                  <th className="px-4 py-3 whitespace-nowrap">Citizen Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3 whitespace-nowrap">Submission Date</th>
                  <th className="px-4 py-3 whitespace-nowrap">Priority</th>
                  <th className="px-4 py-3 whitespace-nowrap">Current Status</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-[#475569]">
                      No complaints match this filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => {
                    const isSelected = activeComplaint?.complaintId === item.complaintId;
                    const statusMeta = STATUS_STYLES[item.status] || STATUS_STYLES.submitted;
                    const priorityMeta = PRIORITY_LEVELS[item.priority] || PRIORITY_LEVELS.medium;
                    return (
                      <tr
                        key={item.complaintId}
                        onClick={() => {
                          setSelectedId(item.complaintId);
                          setRejectError('');
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#F0FDFA]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-4 py-3 font-mono font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                          {item.complaintId}
                        </td>
                        <td className="px-4 py-3 text-[#0F172A] whitespace-nowrap">
                          {item.citizenName || 'Citizen'}
                        </td>
                        <td className="px-4 py-3 text-[#475569]">{item.category}</td>
                        <td className="px-4 py-3 text-[#475569] max-w-[160px] truncate">
                          {item.address}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#475569] tabular-nums whitespace-nowrap">
                          {formatDateTime(item.createdAt)}
                        </td>
                        <td className={`px-4 py-3 font-medium whitespace-nowrap ${priorityMeta.textClass}`}>
                          {priorityMeta.label}
                        </td>
                        <td className={`px-4 py-3 font-medium whitespace-nowrap ${statusMeta.textClass}`}>
                          {statusMeta.label}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Button
                            variant={isSelected ? 'primary' : 'secondary'}
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(item.complaintId);
                              setRejectError('');
                            }}
                          >
                            Review
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* Interactive Authority Review Workbench */}
      {activeComplaint && (
        <div className="space-y-6">
          <Card
            title={`Review: ${activeComplaint.complaintId} — ${activeComplaint.title}`}
            subtitle={`Reported by ${activeComplaint.citizenName || 'Citizen'} · ${activeComplaint.address}`}
            action={
              <Link
                to={`/complaints/${encodeURIComponent(activeComplaint.complaintId)}`}
                className="text-xs font-medium text-[#0F766E] hover:underline whitespace-nowrap"
              >
                Open full details
              </Link>
            }
          >
            <div className="space-y-6">
              <StatusStepper currentStatus={activeComplaint.status} />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Before Evidence & Details */}
                <div className="lg:col-span-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    Before-Cleaning Photograph
                  </h3>
                  <EvidenceImage
                    src={activeComplaint.beforeImages?.[0]?.url}
                    alt={activeComplaint.title}
                    className="w-full h-56 rounded-lg"
                  />
                  {activeComplaint.beforeImages?.[0] && (
                    <p className="text-xs text-[#475569] tabular-nums">
                      {activeComplaint.beforeImages[0].name} ·{' '}
                      {formatBytes(activeComplaint.beforeImages[0].sizeBytes)}
                    </p>
                  )}
                  <p className="text-sm text-[#0F172A] leading-relaxed">
                    {activeComplaint.description}
                  </p>
                </div>

                {/* Authority Actions */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#0F172A]">Authority Actions</h3>

                    {/* Step A: Verify */}
                    {['submitted', 'under_review'].includes(activeComplaint.status) && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                        <p className="text-xs text-[#475569]">
                          Confirm that the location, waste category, and photograph are valid before
                          assigning a cleanup crew.
                        </p>
                        <Button variant="primary" size="sm" onClick={handleVerify}>
                          <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                          Verify Complaint
                        </Button>
                      </div>
                    )}

                    {/* Step B: Reject with reason */}
                    {['submitted', 'under_review', 'verified'].includes(activeComplaint.status) && (
                      <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                        <FormField
                          id="reject-reason"
                          label="Reject Complaint (Reason Required)"
                          error={rejectError}
                        >
                          <input
                            id="reject-reason"
                            type="text"
                            value={rejectReason}
                            onChange={(e) => {
                              setRejectReason(e.target.value);
                              if (rejectError) setRejectError('');
                            }}
                            placeholder="e.g., Duplicate of CC-2026-0002 or insufficient evidence"
                            className={INPUT_CLASSES}
                          />
                        </FormField>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleReject}
                          className="text-red-700 border-red-200 hover:bg-red-50"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          Reject Complaint
                        </Button>
                      </div>
                    )}

                    {/* Step C: Assign Cleaning Staff */}
                    {activeComplaint.status === 'verified' && (
                      <div className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-4 space-y-3">
                        <p className="text-xs font-medium text-[#0F172A]">
                          Assign Verified Complaint to Cleaning Staff
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <select
                            aria-label="Select cleaning staff member"
                            value={selectedStaffId}
                            onChange={(e) => setSelectedStaffId(e.target.value)}
                            className={INPUT_CLASSES}
                          >
                            {staffUsers.map((staff) => (
                              <option key={staff.id} value={staff.id}>
                                {staff.name} ({staff.ward})
                              </option>
                            ))}
                          </select>
                          <Button variant="primary" size="sm" onClick={handleAssign}>
                            <UserPlus className="w-4 h-4" aria-hidden="true" />
                            Assign Staff
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Step D: Monitor Active Task */}
                    {['assigned', 'in_progress'].includes(activeComplaint.status) && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs text-[#475569] space-y-1">
                        <p className="font-semibold text-[#0F172A]">
                          Monitoring Active Cleanup Progress
                        </p>
                        <p>
                          Assigned to{' '}
                          <strong>{activeComplaint.assignedStaff?.name || 'Cleaning Team'}</strong>.
                          Once the staff member uploads an after-cleaning photograph, you can
                          approve and resolve it here.
                        </p>
                      </div>
                    )}

                    {/* Step E: Approve Completion & Resolve */}
                    {activeComplaint.status === 'cleaning_completed' && (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                        <p className="text-xs text-[#0F172A] leading-relaxed">
                          After-cleaning evidence has been uploaded. Review the before-and-after
                          photos below, then approve completion to resolve this complaint and notify
                          the citizen.
                        </p>
                        <Button variant="primary" size="sm" onClick={handleResolve}>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Approve Completion &amp; Resolve
                        </Button>
                      </div>
                    )}

                    {activeComplaint.status === 'resolved' && (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 text-xs text-emerald-900">
                        This complaint is <strong>Resolved</strong> with verified completion
                        evidence.
                      </div>
                    )}

                    {/* NGO Authorization Toggle */}
                    <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(activeComplaint.ngoAuthorized)}
                        onChange={(e) => {
                          toggleNgoAuthorization(
                            activeComplaint.complaintId,
                            e.target.checked,
                            actorName
                          );
                          showToast(
                            e.target.checked
                              ? `${activeComplaint.complaintId} authorized for NGO view (citizen details hidden).`
                              : `${activeComplaint.complaintId} removed from NGO view.`
                          );
                        }}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F766E] accent-[#0F766E]"
                      />
                      <span className="text-xs text-[#0F172A] leading-relaxed">
                        <span className="font-semibold block">
                          Authorize for NGO Partner View
                        </span>
                        <span className="text-[#475569]">
                          When enabled, NGO partners can view location, category, and cleanup status
                          without seeing citizen personal details.
                        </span>
                      </span>
                    </label>
                  </div>

                  {/* Audit Log */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-[#0F172A]">Status Audit History</h3>
                    <ol className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/40 max-h-48 overflow-y-auto">
                      {(activeComplaint.auditLog || []).map((entry) => {
                        const meta = STATUS_STYLES[entry.newStatus] || STATUS_STYLES.submitted;
                        return (
                          <li key={entry.id} className="p-3 space-y-0.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`font-semibold ${meta.textClass}`}>
                                {meta.label}
                              </span>
                              <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                                {formatDateTime(entry.updatedAt)}
                              </span>
                            </div>
                            <p className="text-[#0F172A]">{entry.remarks}</p>
                            <p className="text-[11px] text-[#475569]">{entry.updatedBy}</p>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <CompletionEvidenceSection complaint={activeComplaint} />
        </div>
      )}
    </div>
  );
}
