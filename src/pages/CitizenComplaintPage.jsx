import { useMemo, useState } from 'react';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { StatusStepper } from '../components/common/StatusStepper';
import { ComplaintForm } from '../components/complaints/ComplaintForm';
import { ComplaintSummaryCards } from '../components/complaints/ComplaintSummaryCards';
import { ComplaintTable } from '../components/complaints/ComplaintTable';
import { ComplaintDetailPanel } from '../components/complaints/ComplaintDetailPanel';
import { DEMO_FORM_DRAFT } from '../data/sampleComplaints';
import { STATUS_STYLES } from '../data/constants';
import { useComplaints } from '../hooks/useComplaints';

const EMPTY_FORM = {
  title: '',
  category: '',
  coordinates: '',
  address: '',
  description: '',
  photo: null,
  enableAiTag: true,
};

/**
 * Primary Citizen Complaint & Tracking Portal (CleanConnect UI Specification).
 * Supports interactive Empty, Loading, and Populated states plus real form submission.
 */
export function CitizenComplaintPage() {
  const {
    complaints,
    notifications,
    activeComplaintId,
    setActiveComplaintId,
    isSubmitting,
    pipelineStep,
    pipelineProgress,
    submitComplaint,
  } = useComplaints();

  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [viewMode, setViewMode] = useState('empty'); // 'empty' | 'loading' | 'populated'

  const effectiveMode = isSubmitting ? 'loading' : viewMode;

  const selectedComplaint = useMemo(() => {
    if (activeComplaintId) {
      const found = complaints.find((item) => item.complaintId === activeComplaintId);
      if (found) return found;
    }
    return complaints.find((item) => item.complaintId === 'CC-2026-0002') || complaints[0] || null;
  }, [complaints, activeComplaintId]);

  const relatedNotification = useMemo(() => {
    if (!selectedComplaint) return null;
    return (
      notifications.find((item) => item.complaintId === selectedComplaint.complaintId) ||
      notifications[0] ||
      null
    );
  }, [notifications, selectedComplaint]);

  const handleSubmit = async (values) => {
    if (isSubmitting) return;
    setViewMode('loading');
    const created = await submitComplaint(values);
    if (created) {
      setActiveComplaintId(created.complaintId);
      setViewMode('populated');
    }
  };

  const handleTrySample = async () => {
    if (isSubmitting) return;
    const sample = { ...DEMO_FORM_DRAFT };
    setFormValues(sample);
    await handleSubmit(sample);
  };

  const workspaceSubtitle =
    effectiveMode === 'loading'
      ? 'Running 4-stage local simulation using browser storage (no live Cloudinary or MongoDB upload)...'
      : effectiveMode === 'populated'
      ? 'Showing mock tracking record, 8-state lifecycle progress, photo evidence, and audit history.'
      : 'Complete the form to generate a unique Tracking ID and local tracking record.';

  const workspaceStatusText =
    effectiveMode === 'loading'
      ? 'Processing'
      : effectiveMode === 'populated'
      ? STATUS_STYLES[selectedComplaint?.status]?.label || 'In Progress'
      : 'Awaiting Input';

  return (
    <div className="space-y-6">
      {/* Page Title & Interactive Preview State Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] headline-balance">
            Citizen Waste Complaint Portal
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Report illegal dumping or overflowing bins, attach before-cleaning evidence, and track
            resolution using local mock storage.
          </p>
        </div>

        {/* Segmented Preview Mode Tabs */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-[#475569] hidden sm:inline">Preview State:</span>
          <div
            role="tablist"
            aria-label="Workspace state preview"
            className="inline-flex items-center rounded-lg bg-slate-200/70 p-1 gap-1"
          >
            {[
              { id: 'empty', label: 'Empty' },
              { id: 'loading', label: 'Loading' },
              { id: 'populated', label: 'Populated' },
            ].map((tab) => {
              const isActive = effectiveMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  disabled={isSubmitting}
                  onClick={() => {
                    if (!isSubmitting) setViewMode(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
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
      </div>

      {/* Main 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Input Panel */}
        <div className="lg:col-span-5 xl:col-span-4">
          <Card
            title="New Waste Complaint"
            subtitle="Complete required details to register your issue."
          >
            <ComplaintForm
              formValues={formValues}
              onChange={setFormValues}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
            />
          </Card>
        </div>

        {/* Right Output Panel */}
        <div className="lg:col-span-7 xl:col-span-8">
          <Card
            title="Submission & Tracking Workspace"
            subtitle={workspaceSubtitle}
            action={
              <span className="text-xs font-medium text-[#0F766E] whitespace-nowrap">
                {workspaceStatusText}
              </span>
            }
          >
            {effectiveMode === 'empty' && <EmptyState onTrySample={handleTrySample} />}

            {effectiveMode === 'loading' && (
              <LoadingState
                currentStep={isSubmitting ? pipelineStep : 3}
                progress={isSubmitting ? pipelineProgress : 68}
              />
            )}

            {effectiveMode === 'populated' && (
              <div className="space-y-6">
                <ComplaintSummaryCards
                  complaint={selectedComplaint}
                  allComplaints={complaints}
                />

                <StatusStepper currentStatus={selectedComplaint?.status || 'submitted'} />

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      My Submitted Complaints
                    </h3>
                    <span className="text-xs text-[#475569]">
                      Click any row to inspect evidence &amp; audit trail
                    </span>
                  </div>
                  <ComplaintTable
                    complaints={complaints}
                    selectedId={selectedComplaint?.complaintId}
                    onSelect={(id) => setActiveComplaintId(id)}
                  />
                </div>

                <ComplaintDetailPanel
                  complaint={selectedComplaint}
                  notification={relatedNotification}
                />
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
