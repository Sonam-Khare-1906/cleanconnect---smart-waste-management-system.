import { FileText, Play } from 'lucide-react';
import { Button } from './Button';

/**
 * Initial Empty State shown before a complaint submission is active.
 * Matches CleanConnect UI Design Screen 1.
 */
export function EmptyState({ onTrySample }) {
  const steps = [
    {
      num: '1',
      title: 'Describe & Locate',
      body: 'Enter a clear title, select one of the 6 waste categories, and add a street landmark.',
    },
    {
      num: '2',
      title: 'Attach "Before" Photo',
      body: 'Upload a JPG or PNG image (maximum 5 MB). Validation runs before any record is saved.',
    },
    {
      num: '3',
      title: 'Track & Export',
      body: 'Receive a unique Tracking ID (e.g., CC-2026-0004), view lifecycle steps, and export CSV/JSON.',
    },
  ];

  return (
    <div className="flex flex-col items-center text-center py-8 px-2 sm:px-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-[#475569] mb-4">
        <FileText className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-[#0F172A]">No active submission yet</h3>
      <p className="mt-1.5 text-sm text-[#475569] max-w-md leading-relaxed">
        Use the complaint form to report a waste issue. CleanConnect validates details, stores
        photo evidence, and creates an auditable tracking record.
      </p>

      <ol className="mt-7 w-full max-w-lg text-left space-y-4 border-t border-b border-slate-200 py-5">
        {steps.map((step) => (
          <li key={step.num} className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-white text-xs font-semibold tabular-nums mt-0.5">
              {step.num}
            </span>
            <div>
              <p className="text-sm font-medium text-[#0F172A]">{step.title}</p>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6">
        <Button variant="secondary" onClick={onTrySample}>
          <Play className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          Try Sample Submission
        </Button>
      </div>
    </div>
  );
}
