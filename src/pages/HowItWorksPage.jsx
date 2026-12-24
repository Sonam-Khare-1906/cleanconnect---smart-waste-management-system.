import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { LIFECYCLE_STATES, WASTE_CATEGORIES } from '../data/constants';

const ROLE_GUIDES = [
  {
    role: 'For Citizens',
    steps: [
      'Open the Report Waste page and fill in the title, waste category, street landmark, and description.',
      'Attach a clear JPG or PNG before-cleaning photograph (up to 5 MB).',
      'Submit the form to receive your unique CC-YYYY-NNNN Tracking ID.',
      'Check status progress anytime via Track ID or My Complaints.',
    ],
  },
  {
    role: 'For Municipal Authorities',
    steps: [
      'Review incoming complaints and attached photographs within your ward jurisdiction.',
      'Verify valid reports or reject invalid/duplicate complaints with a documented reason.',
      'Assign verified reports to available municipal cleaning staff.',
      'Confirm after-cleaning photo evidence before closing a complaint as Resolved.',
    ],
  },
  {
    role: 'For Cleaning Staff',
    steps: [
      'Open assigned tasks to review the street landmark, coordinates, and before-photo.',
      'Accept the task and move status to In Progress once work begins.',
      'Upload separate after-cleaning photographs and brief completion notes.',
      'Submit the update so the authority can verify and notify the citizen.',
    ],
  },
];

const FAQS = [
  {
    q: 'What image formats are accepted for waste evidence?',
    a: 'CleanConnect accepts JPG and PNG images up to 5 MB per photo. Validation runs immediately in the browser before submission.',
  },
  {
    q: 'Do I need an account to track an existing complaint?',
    a: 'No. Anyone with a valid Tracking ID (such as CC-2026-0002) can check its current status and audit history from the Track ID page.',
  },
  {
    q: 'Is the login system connected to a live backend right now?',
    a: 'Not yet. This frontend uses clearly labelled demo accounts and browser localStorage so you can test role navigation safely before backend APIs are added.',
  },
  {
    q: 'How are before-cleaning and after-cleaning photos kept separate?',
    a: 'Each complaint record stores citizen before-evidence photos and staff completion photos in separate fields so original reports are never overwritten.',
  },
];

/**
 * How It Works Page (Module 1).
 */
export function HowItWorksPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-[#0F766E]">Step-by-Step Guide</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] headline-balance">
            How CleanConnect Works
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Follow the end-to-end journey of a waste complaint from a citizen&apos;s smartphone to
            verified municipal cleanup.
          </p>
        </div>

        <Link to="/report" className="shrink-0">
          <Button variant="primary">
            Try Report Form
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      {/* Role-by-Role Walkthrough */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {ROLE_GUIDES.map((guide) => (
          <Card key={guide.role} title={guide.role}>
            <ol className="space-y-3.5 text-sm text-[#475569] leading-relaxed">
              {guide.steps.map((step, idx) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F0FDFA] text-[#0F766E] text-xs font-semibold tabular-nums mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </section>

      {/* 8-State Lifecycle Summary */}
      <Card
        title="The 8-State Complaint Lifecycle"
        subtitle="Every status change appends a timestamped record to the audit log."
      >
        <ol className="divide-y divide-slate-200">
          {LIFECYCLE_STATES.map((state) => (
            <li
              key={state.key}
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3 sm:w-52 shrink-0">
                <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums w-5">
                  0{state.step}.
                </span>
                <span className="text-sm font-semibold text-[#0F172A]">{state.label}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569]">{state.description}</p>
            </li>
          ))}
        </ol>
      </Card>

      {/* Waste Categories & Interactive FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5">
          <Card
            title="6 Supported Waste Categories"
            subtitle="Used to route each complaint to the appropriate cleanup team."
          >
            <ul className="divide-y divide-slate-200">
              {WASTE_CATEGORIES.map((category, idx) => (
                <li
                  key={category}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-sm"
                >
                  <span className="font-medium text-[#0F172A]">{category}</span>
                  <span className="font-mono text-xs text-[#475569] tabular-nums">
                    0{idx + 1}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card title="Frequently Asked Questions">
            <div className="divide-y divide-slate-200">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 py-1.5 text-left text-sm font-semibold text-[#0F172A] hover:text-[#0F766E] transition-colors cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#475569] transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
