import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ImagePlus,
  Loader2,
  Play,
  Upload,
  X,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField, INPUT_CLASSES } from '../components/common/FormField';
import { StatusStepper } from '../components/common/StatusStepper';
import { EvidenceImage } from '../components/common/EvidenceImage';
import { CompletionEvidenceSection } from '../components/complaints/CompletionEvidenceSection';
import { PRIORITY_LEVELS, STATUS_STYLES } from '../data/constants';
import { SAMPLE_PHOTO_URLS } from '../data/sampleComplaints';
import { formatBytes, formatDateTime, validatePhotoFile } from '../utils/validation';
import { useAuth } from '../hooks/useAuth';
import { useComplaints } from '../hooks/useComplaints';

/**
 * MODULE 2: Cleaning Staff Dashboard (/staff)
 * Displays assigned tasks and interactive actions:
 * Accept task, Start cleaning, Update progress, Upload after-cleaning photo, Add remarks, Submit evidence.
 */
export function StaffDashboardPage() {
  const { currentUser } = useAuth();
  const {
    complaints,
    staffAcceptTask,
    staffStartCleaning,
    staffAddProgressNote,
    submitCleaningEvidence,
  } = useComplaints();

  const fileInputRef = useRef(null);
  const actorName = `${currentUser?.name || 'Vikram Shinde'} (Cleaning Staff)`;

  const assignedTasks = useMemo(
    () =>
      complaints.filter(
        (item) =>
          item.assignedStaff ||
          ['assigned', 'in_progress', 'cleaning_completed'].includes(item.status)
      ),
    [complaints]
  );

  const [selectedId, setSelectedId] = useState(assignedTasks[0]?.complaintId || null);
  const [progressNote, setProgressNote] = useState('');
  const [afterPhoto, setAfterPhoto] = useState(null);
  const [afterPhotoError, setAfterPhotoError] = useState('');
  const [completionRemarks, setCompletionRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [feedback, setFeedback] = useState('');

  const activeTask =
    assignedTasks.find((t) => t.complaintId === selectedId) || assignedTasks[0] || null;

  const stats = useMemo(
    () => [
      { label: 'Assigned Tasks', value: assignedTasks.length, icon: ClipboardCheck, tone: 'text-[#0F172A]' },
      {
        label: 'Pending Tasks',
        value: assignedTasks.filter((t) => t.status === 'assigned').length,
        icon: Clock,
        tone: 'text-indigo-700',
      },
      {
        label: 'In Progress Tasks',
        value: assignedTasks.filter((t) => t.status === 'in_progress').length,
        icon: Loader2,
        tone: 'text-amber-700',
      },
      {
        label: 'Completed Tasks',
        value: assignedTasks.filter((t) => ['cleaning_completed', 'resolved'].includes(t.status))
          .length,
        icon: CheckCircle2,
        tone: 'text-emerald-700',
      },
    ],
    [assignedTasks]
  );

  const showNotice = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3200);
  };

  const handlePhotoFile = (file) => {
    const err = validatePhotoFile(file);
    if (err) {
      setAfterPhotoError(err);
      return;
    }
    setAfterPhotoError('');
    const reader = new FileReader();
    reader.onload = () => {
      setAfterPhoto({
        name: file.name,
        sizeBytes: file.size,
        url: typeof reader.result === 'string' ? reader.result : '',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAttachSampleAfter = () => {
    setAfterPhotoError('');
    setAfterPhoto({
      name: 'cleaned_site_after.jpg',
      sizeBytes: 396420,
      url: SAMPLE_PHOTO_URLS.lakeAfter,
    });
  };

  const handleSubmitEvidence = (event) => {
    event.preventDefault();
    if (!activeTask) return;

    let hasErr = false;
    if (!afterPhoto) {
      setAfterPhotoError('Please attach an after-cleaning photograph (JPG/PNG, max 5 MB).');
      hasErr = true;
    }
    if (completionRemarks.trim().length < 8) {
      setRemarksError('Please add completion remarks (minimum 8 characters).');
      hasErr = true;
    }
    if (hasErr) return;

    submitCleaningEvidence(
      activeTask.complaintId,
      { photo: afterPhoto, remarks: completionRemarks },
      actorName
    );
    setAfterPhoto(null);
    setCompletionRemarks('');
    setRemarksError('');
    showNotice(
      `Completion evidence uploaded for ${activeTask.complaintId}. Sent to authority for verification.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#0F766E]">
          Cleaning Staff · {currentUser?.ward || 'Field Crew'} (Demo)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          Cleaning Staff Dashboard
        </h1>
        <p className="text-sm text-[#475569]">
          Accept assigned cleanup tasks, update field progress, and upload after-cleaning photo
          evidence for authority approval.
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

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] px-4 py-2.5 text-xs font-medium text-[#0F766E]"
        >
          {feedback}
        </div>
      )}

      {/* Assigned Tasks Table */}
      <Card title="Assigned Tasks" subtitle="Click a task to open its field workflow panel.">
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-[#475569]">
                <th className="px-4 py-3 whitespace-nowrap">Complaint ID</th>
                <th className="px-4 py-3">Waste Category</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 whitespace-nowrap">Priority</th>
                <th className="px-4 py-3 whitespace-nowrap">Assignment Date</th>
                <th className="px-4 py-3 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 whitespace-nowrap text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white text-xs">
              {assignedTasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#475569]">
                    No assigned tasks yet. Assign a verified complaint from the Authority Dashboard.
                  </td>
                </tr>
              ) : (
                assignedTasks.map((task) => {
                  const isSelected = activeTask?.complaintId === task.complaintId;
                  const statusMeta = STATUS_STYLES[task.status] || STATUS_STYLES.assigned;
                  const priorityMeta = PRIORITY_LEVELS[task.priority] || PRIORITY_LEVELS.medium;
                  return (
                    <tr
                      key={task.complaintId}
                      onClick={() => setSelectedId(task.complaintId)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#F0FDFA]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3 font-mono font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                        {task.complaintId}
                      </td>
                      <td className="px-4 py-3 text-[#0F172A]">{task.category}</td>
                      <td className="px-4 py-3 text-[#475569] max-w-[160px] truncate">
                        {task.address}
                      </td>
                      <td className="px-4 py-3 text-[#475569] max-w-[200px] truncate">
                        {task.description}
                      </td>
                      <td className={`px-4 py-3 font-medium whitespace-nowrap ${priorityMeta.textClass}`}>
                        {priorityMeta.label}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#475569] tabular-nums whitespace-nowrap">
                        {formatDateTime(task.assignedStaff?.assignedAt || task.createdAt)}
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
                            setSelectedId(task.complaintId);
                          }}
                        >
                          Open Task
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Selected Task Field Workbench */}
      {activeTask && (
        <div className="space-y-6">
          <Card
            title={`Task Workbench: ${activeTask.complaintId} — ${activeTask.title}`}
            subtitle={`${activeTask.address} · Assigned to ${activeTask.assignedStaff?.name || currentUser?.name}`}
          >
            <div className="space-y-6">
              <StatusStepper currentStatus={activeTask.status} />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    Original Before-Cleaning Photo
                  </h3>
                  <EvidenceImage
                    src={activeTask.beforeImages?.[0]?.url}
                    alt={activeTask.title}
                    className="w-full h-56 rounded-lg"
                  />
                  <p className="text-sm text-[#0F172A] leading-relaxed">{activeTask.description}</p>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  {/* Step 1 & 2: Accept / Start Cleaning */}
                  {activeTask.status === 'assigned' && (
                    <div className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-4 flex flex-wrap items-center gap-3">
                      {!activeTask.assignedStaff?.acceptedAt && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            staffAcceptTask(activeTask.complaintId, actorName);
                            showNotice(`Task ${activeTask.complaintId} accepted.`);
                          }}
                        >
                          <ClipboardCheck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                          Accept Task
                        </Button>
                      )}
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          staffStartCleaning(activeTask.complaintId, actorName);
                          showNotice(`Cleaning started on ${activeTask.complaintId}. Citizen notified.`);
                        }}
                      >
                        <Play className="w-4 h-4" aria-hidden="true" />
                        Start Cleaning
                      </Button>
                    </div>
                  )}

                  {/* Step 3: Progress Update */}
                  {activeTask.status === 'in_progress' && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      <h3 className="text-sm font-semibold text-[#0F172A]">Update Progress</h3>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={progressNote}
                          onChange={(e) => setProgressNote(e.target.value)}
                          placeholder="e.g., Loading bagged waste onto utility truck"
                          className={INPUT_CLASSES}
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!progressNote.trim()}
                          onClick={() => {
                            staffAddProgressNote(activeTask.complaintId, progressNote, actorName);
                            setProgressNote('');
                            showNotice('Progress update added to task history.');
                          }}
                        >
                          Add Note
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Step 4 & 5: Upload After-Cleaning Photo & Completion Remarks */}
                  {['assigned', 'in_progress'].includes(activeTask.status) && (
                    <form
                      onSubmit={handleSubmitEvidence}
                      noValidate
                      className="rounded-lg border border-slate-200 bg-white p-4 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#0F172A]">
                          Upload After-Cleaning Evidence (Mock Local Upload)
                        </h3>
                        <Button
                          variant="link"
                          size="sm"
                          onClick={handleAttachSampleAfter}
                          className="text-xs font-medium"
                        >
                          Use sample clean photo
                        </Button>
                      </div>

                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-[#0F766E] hover:bg-[#F0FDFA]/40 cursor-pointer transition-colors"
                      >
                        <ImagePlus className="w-5 h-5 text-[#0F766E] mb-1" aria-hidden="true" />
                        <p className="text-xs font-medium text-[#0F172A]">
                          Click to select after-cleaning photo
                        </p>
                        <p className="text-[11px] text-[#475569]">JPG or PNG · Max 5 MB</p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handlePhotoFile(file);
                            e.target.value = '';
                          }}
                        />
                      </div>

                      {afterPhoto && (
                        <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5 bg-slate-50">
                          <EvidenceImage
                            src={afterPhoto.url}
                            alt="After-cleaning preview"
                            className="h-12 w-16 shrink-0"
                          />
                          <div className="min-w-0 flex-1 text-xs">
                            <p className="font-medium text-[#0F172A] truncate">{afterPhoto.name}</p>
                            <p className="text-[#475569] tabular-nums">
                              {formatBytes(afterPhoto.sizeBytes)} · Ready to submit
                            </p>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setAfterPhoto(null)}
                            aria-label="Remove after-cleaning photo"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      )}

                      {afterPhotoError && (
                        <p role="alert" className="text-xs font-medium text-red-700">
                          {afterPhotoError}
                        </p>
                      )}

                      <FormField
                        id="completion-remarks"
                        label="Completion Remarks"
                        required
                        error={remarksError}
                      >
                        <textarea
                          id="completion-remarks"
                          rows={3}
                          value={completionRemarks}
                          onChange={(e) => {
                            setCompletionRemarks(e.target.value);
                            if (remarksError) setRemarksError('');
                          }}
                          placeholder="Describe cleanup completed and site condition..."
                          className={`${INPUT_CLASSES} min-h-[84px] resize-y`}
                        />
                      </FormField>

                      <Button type="submit" size="md">
                        <Upload className="w-4 h-4" aria-hidden="true" />
                        Submit Evidence for Authority Verification
                      </Button>
                    </form>
                  )}

                  {activeTask.status === 'cleaning_completed' && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
                      After-cleaning evidence submitted. Waiting for Municipal Authority to review
                      and mark this complaint Resolved.
                    </div>
                  )}

                  {activeTask.status === 'resolved' && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-900">
                      This task has been verified and approved as <strong>Resolved</strong>.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>

          <CompletionEvidenceSection complaint={activeTask} />
        </div>
      )}
    </div>
  );
}
