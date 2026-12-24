import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  History,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { EvidenceImage } from '../components/common/EvidenceImage';
import { BeforeAfterSlider } from '../components/common/BeforeAfterSlider';
import { LIFECYCLE_STATES } from '../data/constants';
import { SAMPLE_PHOTO_URLS } from '../data/sampleComplaints';
import { useComplaints } from '../hooks/useComplaints';

const HERO_IMAGE = '/src/assets/images/hero_clean_community_1798040476956.jpg';
const TEAM_IMAGE = '/src/assets/images/community_cleanup_team_1798040478297.jpg';

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Report with Photo Proof',
    description:
      'Citizens submit the waste category, street landmark, description, and a before-cleaning photograph (JPG/PNG up to 5 MB).',
  },
  {
    number: '02',
    title: 'Receive Tracking ID',
    description:
      'Every report receives a unique CC-YYYY-NNNN tracking code so citizens can check progress without repeated phone calls.',
  },
  {
    number: '03',
    title: 'Verify & Dispatch Crew',
    description:
      'Municipal authorities review valid complaints, reject duplicates with a reason, and assign cleaning staff with clear accountability.',
  },
  {
    number: '04',
    title: 'Clean & Confirm Resolution',
    description:
      'Field teams update task status and attach separate after-cleaning photos before authorities mark the issue resolved.',
  },
];

const IMPACT_HIGHLIGHTS = [
  { label: 'Waste Categories Covered', value: '6', detail: 'Roadside, water bodies, residential & more' },
  { label: 'Tracked Lifecycle Stages', value: '8', detail: 'Submitted through Resolved or Rejected' },
  { label: 'Connected Civic Roles', value: '5', detail: 'Citizens, authorities, staff, NGOs & admins' },
  { label: 'Evidence Separation', value: '2×', detail: 'Before and after photos stored independently' },
];

/**
 * CleanConnect Main Landing Page (Polished civic-tech edition).
 */
export function HomePage() {
  const { complaints } = useComplaints();
  const resolvedCount = complaints.filter((c) => c.status === 'resolved').length;

  return (
    <div className="space-y-16 sm:space-y-24 animate-fade-in">
      {/* Hero Section */}
      <section className="space-y-10 pt-2 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#0F766E] tracking-wide">
                CleanConnect · Smart Waste Management System
              </p>
              <h1
                className="font-bold tracking-[-0.025em] text-[#0F172A] leading-[1.08] headline-balance"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.6rem)' }}
              >
                Together for a Cleaner Community
              </h1>
              <p className="text-base sm:text-[17px] text-[#475569] leading-relaxed max-w-xl">
                Unreported garbage near roads, ponds, and residential lanes delays cleanup and leaves
                residents in the dark. CleanConnect gives citizens one clear place to report waste,
                attach photo evidence, and track municipal resolution end to end.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/report">
                <Button variant="primary" size="lg">
                  Report Waste
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/track">
                <Button variant="secondary" size="lg">
                  <Search className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                  Track Complaint
                </Button>
              </Link>
            </div>

            <p className="text-xs text-[#475569] tabular-nums pt-1 border-t border-slate-200/80">
              {complaints.length} sample reports loaded · {resolvedCount} resolved with verified
              after-cleaning photos · Demo frontend preview
            </p>
          </div>

          <div className="lg:col-span-6 min-h-[290px] sm:min-h-[380px]">
            <div className="h-full rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-[0_14px_40px_-18px_rgba(15,23,42,0.2)]">
              <EvidenceImage
                src={HERO_IMAGE}
                alt="Clean sunlit neighborhood walkway beside a community pond with organized recycling bins"
                className="w-full h-full min-h-[290px] sm:min-h-[380px] max-h-[470px] rounded-none border-0 object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Structure Strip */}
        <div className="surface-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 rounded-2xl overflow-hidden">
          {IMPACT_HIGHLIGHTS.map((item) => (
            <div key={item.label} className="p-5 sm:p-6 space-y-1.5 hover:bg-slate-50/60 transition-colors">
              <p className="text-3xl font-bold text-[#0F766E] font-mono tabular-nums tracking-tight">
                {item.value}
              </p>
              <p className="text-sm font-semibold text-[#0F172A]">{item.label}</p>
              <p className="text-xs text-[#475569] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Before / After Transformation Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <div className="shadow-[0_14px_34px_-16px_rgba(15,23,42,0.18)] rounded-2xl">
            <BeforeAfterSlider
              beforeSrc={SAMPLE_PHOTO_URLS.lake}
              afterSrc={SAMPLE_PHOTO_URLS.lakeAfter}
              beforeLabel="Before Cleaning"
              afterLabel="After Verification"
              alt="Community pond walkway cleanup example"
              className="h-[290px] sm:h-[380px]"
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-semibold text-[#0F766E] tracking-wide">
            Transparent Proof · Sample Case CC-2026-0001
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] headline-balance">
            Drag to See Verified Before &amp; After Evidence
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Every resolved complaint in CleanConnect can pair the citizen&apos;s original photograph
            with the municipal crew&apos;s after-cleaning photo—so communities can verify work
            instead of guessing.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/track?id=CC-2026-0001">
              <Button variant="secondary">
                Inspect CC-2026-0001
                <ArrowRight className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              How It Works
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Four straightforward steps connect residents, municipal reviewers, and field cleaning
              teams around a single shared complaint record.
            </p>
          </div>
          <Link to="/how-it-works" className="text-sm font-semibold text-[#0F766E] hover:underline shrink-0">
            See full guide →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <article
              key={step.number}
              className="surface-card surface-card-interactive rounded-2xl p-6 space-y-3"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDFA] border border-[#99F6E4] font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                {step.number}
              </span>
              <h3 className="text-base font-semibold text-[#0F172A]">{step.title}</h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Features: Asymmetric Bento Layout */}
      <section className="space-y-7">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Built for Accountable Waste Resolution
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Every workflow addresses a common breakdown in local complaint handling—missing photo
            proof, lost reports, unclear ownership, and zero status feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article className="md:col-span-2 surface-card surface-card-interactive rounded-2xl p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E]">
                <Camera className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-[#0F172A]">
                Verified Before-and-After Photo Evidence
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Citizen &ldquo;Before&rdquo; photographs are validated for JPG/PNG format and size
                (maximum 5 MB) before saving, and stored separately from municipal staff
                &ldquo;After&rdquo; cleanup photos so completion can be checked transparently.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569] pt-3 border-t border-slate-100">
              <span>Format check: JPG / PNG</span>
              <span aria-hidden="true">·</span>
              <span>Max file size: 5 MB</span>
              <span aria-hidden="true">·</span>
              <span>Separate evidence slots</span>
            </div>
          </article>

          <article className="surface-card surface-card-interactive rounded-2xl p-6 space-y-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E]">
              <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold text-[#0F172A]">Unique Tracking IDs</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Instant codes like <span className="font-mono text-xs text-[#0F172A] font-medium">CC-2026-0002</span>{' '}
              let residents and authorities reference the exact same record.
            </p>
          </article>

          <article className="surface-card surface-card-interactive rounded-2xl p-6 space-y-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E]">
              <History className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold text-[#0F172A]">Immutable Audit Trail</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Every verification, assignment, rejection reason, and resolution step is timestamped
              along with the responsible role.
            </p>
          </article>

          <article className="surface-card surface-card-interactive rounded-2xl p-6 space-y-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E]">
              <Users className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold text-[#0F172A]">Role-Based Coordination</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Dedicated dashboards for Citizens, Authorities, Cleaning Staff, NGOs, and
              Administrators keep each team focused.
            </p>
          </article>

          <article className="surface-card surface-card-interactive rounded-2xl p-6 space-y-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E]">
              <FileDown className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold text-[#0F172A]">One-Click Receipt Exports</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Copy a Tracking ID, copy structured JSON, or download a CSV summary for ward
              follow-ups and record keeping.
            </p>
          </article>
        </div>
      </section>

      {/* Complaint Lifecycle Explanation */}
      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A]">
              Transparent 8-State Complaint Lifecycle
            </h2>
            <p className="text-sm text-[#475569]">
              Every report follows a documented path from initial submission to final verification
              or documented rejection.
            </p>
          </div>
          <Link to="/lifecycle" className="text-sm font-semibold text-[#0F766E] hover:underline shrink-0">
            Explore lifecycle →
          </Link>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {LIFECYCLE_STATES.map((state) => (
            <li
              key={state.key}
              className={`rounded-xl p-4 border space-y-1.5 transition-colors ${
                state.key === 'rejected'
                  ? 'border-red-200/90 bg-red-50/40'
                  : 'border-slate-200/80 bg-slate-50/70 hover:bg-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums">
                  {state.step}.
                </span>
                <span className="text-sm font-semibold text-[#0F172A]">{state.label}</span>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">{state.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Community Cleanliness Impact */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6">
          <div className="h-full rounded-2xl overflow-hidden border border-slate-200 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.16)]">
            <EvidenceImage
              src={TEAM_IMAGE}
              alt="Municipal sanitation coordinator and neighborhood volunteers inspecting clean recycling bins on a residential street"
              className="w-full h-full min-h-[260px] max-h-[390px] rounded-none border-0 object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] headline-balance">
              Stronger Collaboration Between Citizens &amp; Cities
            </h2>
            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              Cleaner neighborhoods depend on clear communication, not just complaint forms. When
              residents, municipal wards, cleaning crews, and NGO partners share verified updates,
              repeated dumping spots get resolved faster and stay monitored.
            </p>
          </div>

          <ul className="space-y-2.5 text-sm text-[#0F172A]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
              <span>Fewer missed roadside, pond, and residential waste hazards.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
              <span>Clear accountability showing who verified, assigned, and resolved each issue.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-1" aria-hidden="true" />
              <span>Privacy-conscious records that avoid publicly exposing citizen phone numbers.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Dark Teal Civic Closing CTA Banner (honoring UI PDF Page 1 hero aesthetic) */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F766E] via-[#115E59] to-[#0D4F4A] text-white p-8 sm:p-12">
        <div
          aria-hidden="true"
          className="civic-grid-pattern pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight headline-balance">
              Ready to Report a Waste Issue or Explore All 5 Dashboards?
            </h2>
            <p className="text-sm text-teal-100 leading-relaxed">
              Submit a report with sample photo proof, or sign in with one click on the Login page
              to preview Citizen, Authority, Cleaning Staff, NGO, and Admin workflows.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/report">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#0F766E] shadow-sm hover:bg-teal-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Report Waste
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Link>
            <Link to="/login">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Demo Roles
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
