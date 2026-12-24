import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ClipboardList, Plus, ShieldCheck, Users } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField, INPUT_CLASSES } from '../components/common/FormField';
import { STATUS_STYLES } from '../data/constants';
import { formatDateTime } from '../utils/validation';
import { useAuth } from '../hooks/useAuth';
import { useComplaints } from '../hooks/useComplaints';

/**
 * MODULE 3: NGO Dashboard (/ngo)
 * Strictly scoped to authorized complaints (ngoAuthorized === true) and community activities.
 * NEVER displays private citizen information (no citizen name, ID, or mobile number).
 */
export function NgoDashboardPage() {
  const { currentUser } = useAuth();
  const { complaints, ngoActivities, addNgoActivity, toggleNgoActivityStatus } = useComplaints();

  const authorizedComplaints = useMemo(
    () => complaints.filter((item) => item.ngoAuthorized === true),
    [complaints]
  );

  const [form, setForm] = useState({
    complaintId: authorizedComplaints[0]?.complaintId || '',
    title: '',
    date: '2026-12-28',
    volunteers: '10',
    notes: '',
  });
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const stats = useMemo(
    () => [
      {
        label: 'Authorized Complaints',
        value: authorizedComplaints.length,
        icon: ShieldCheck,
        tone: 'text-[#0F766E]',
      },
      {
        label: 'Community Activities',
        value: ngoActivities.length,
        icon: Users,
        tone: 'text-[#0F172A]',
      },
      {
        label: 'Assigned Activities',
        value: ngoActivities.filter((a) => a.status === 'assigned').length,
        icon: ClipboardList,
        tone: 'text-indigo-700',
      },
      {
        label: 'Completed Activities',
        value: ngoActivities.filter((a) => a.status === 'completed').length,
        icon: CheckCircle2,
        tone: 'text-emerald-700',
      },
    ],
    [authorizedComplaints, ngoActivities]
  );

  const handleCreateActivity = (event) => {
    event.preventDefault();
    if (!form.title.trim() || form.title.trim().length < 4) {
      setFormError('Enter an activity title (minimum 4 characters).');
      return;
    }
    const target =
      authorizedComplaints.find((c) => c.complaintId === form.complaintId) ||
      authorizedComplaints[0];

    addNgoActivity({
      complaintId: target?.complaintId || 'General',
      title: form.title.trim(),
      location: target?.address || 'Community Zone',
      date: form.date || '2026-12-28',
      volunteers: Number(form.volunteers) || 1,
      notes: form.notes.trim() || 'Community cleanliness coordination activity.',
    });

    setForm({
      complaintId: authorizedComplaints[0]?.complaintId || '',
      title: '',
      date: '2026-12-28',
      volunteers: '10',
      notes: '',
    });
    setFormError('');
    setNotice('Community activity added to your NGO schedule.');
    setTimeout(() => setNotice(''), 2800);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F766E]">
          NGO Partner · {currentUser?.ward || 'Volunteer Network'} (Demo)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          NGO Dashboard
        </h1>
        <p className="text-sm text-[#475569]">
          Monitor municipal-authorized complaints and coordinate community cleanliness drives.
          Private citizen details are intentionally withheld.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <section
              key={stat.label}
              className="surface-card surface-card-interactive rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#475569]">{stat.label}</p>
                <Icon className={`w-4 h-4 ${stat.tone}`} aria-hidden="true" />
              </div>
              <p className={`text-3xl font-bold font-mono tabular-nums ${stat.tone}`}>
                {stat.value}
              </p>
            </section>
          );
        })}
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] px-4 py-2.5 text-xs font-medium text-[#0F766E]"
        >
          {notice}
        </div>
      )}

      {/* Authorized Complaints (Citizen PII strictly excluded) */}
      <Card
        title="Authorized Complaints"
        subtitle="Only complaints explicitly authorized by Municipal Authority appear here. Citizen names and phone numbers are excluded."
      >
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-[#475569]">
                <th className="px-4 py-3 whitespace-nowrap">Complaint ID</th>
                <th className="px-4 py-3">Issue Title</th>
                <th className="px-4 py-3">Waste Category</th>
                <th className="px-4 py-3">Area / Location</th>
                <th className="px-4 py-3 whitespace-nowrap">Reported Date</th>
                <th className="px-4 py-3 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white text-xs">
              {authorizedComplaints.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#475569]">
                    No complaints are currently authorized for NGO view.
                  </td>
                </tr>
              ) : (
                authorizedComplaints.map((item) => {
                  const statusMeta = STATUS_STYLES[item.status] || STATUS_STYLES.submitted;
                  return (
                    <tr key={item.complaintId} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                        {item.complaintId}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#0F172A]">{item.title}</td>
                      <td className="px-4 py-3 text-[#475569]">{item.category}</td>
                      <td className="px-4 py-3 text-[#475569]">{item.address}</td>
                      <td className="px-4 py-3 font-mono text-[#475569] tabular-nums whitespace-nowrap">
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td className={`px-4 py-3 font-medium whitespace-nowrap ${statusMeta.textClass}`}>
                        {statusMeta.label}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Community Cleaning Activities + Add Activity Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <Card title="Community Cleaning Activities">
            <ul className="divide-y divide-slate-200">
              {ngoActivities.map((activity) => (
                <li
                  key={activity.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                      <span className="font-mono font-medium text-[#0F766E]">
                        {activity.complaintId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        {activity.date}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{activity.volunteers} volunteers</span>
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A]">{activity.title}</p>
                    <p className="text-xs text-[#475569] leading-relaxed">{activity.notes}</p>
                    <p className="text-[11px] text-[#475569]">Location: {activity.location}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        activity.status === 'completed' ? 'text-emerald-700' : 'text-indigo-700'
                      }`}
                    >
                      {activity.status === 'completed' ? 'Completed' : 'Assigned'}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleNgoActivityStatus(activity.id)}
                    >
                      {activity.status === 'completed' ? 'Reopen' : 'Mark Completed'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card title="Log New Activity" subtitle="Schedule a drive tied to an authorized report.">
            <form onSubmit={handleCreateActivity} noValidate className="space-y-4">
              <FormField id="ngo-complaint" label="Linked Authorized Complaint">
                <select
                  id="ngo-complaint"
                  value={form.complaintId}
                  onChange={(e) => setForm((prev) => ({ ...prev, complaintId: e.target.value }))}
                  className={INPUT_CLASSES}
                >
                  {authorizedComplaints.map((item) => (
                    <option key={item.complaintId} value={item.complaintId}>
                      {item.complaintId} — {item.title}
                    </option>
                  ))}
                  {authorizedComplaints.length === 0 && (
                    <option value="">No authorized complaints</option>
                  )}
                </select>
              </FormField>

              <FormField id="ngo-title" label="Activity Title" required error={formError}>
                <input
                  id="ngo-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, title: e.target.value }));
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g., Weekend Waste Awareness Walk"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField id="ngo-date" label="Activity Date">
                  <input
                    id="ngo-date"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                    className={INPUT_CLASSES}
                  />
                </FormField>
                <FormField id="ngo-volunteers" label="Volunteers">
                  <input
                    id="ngo-volunteers"
                    type="number"
                    min="1"
                    max="500"
                    value={form.volunteers}
                    onChange={(e) => setForm((prev) => ({ ...prev, volunteers: e.target.value }))}
                    className={INPUT_CLASSES}
                  />
                </FormField>
              </div>

              <FormField id="ngo-notes" label="Notes">
                <textarea
                  id="ngo-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Key objectives or coordination details..."
                  className={`${INPUT_CLASSES} min-h-[72px] resize-y`}
                />
              </FormField>

              <Button type="submit" size="md" className="w-full">
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Community Activity
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
