import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { EvidenceImage } from '../components/common/EvidenceImage';
import { USER_ROLES } from '../data/constants';

const TEAM_IMAGE = '/src/assets/images/community_cleanup_team_1798040478297.jpg';

const PROBLEMS_SOLVED = [
  'Garbage dumped near roads, ponds, lakes, and residential streets goes unreported.',
  'Citizens lack a single accessible portal to submit location and photographic proof.',
  'Municipal teams struggle with scattered channels and delayed coordination.',
  'Residents cannot easily verify whether a reported site was actually cleaned.',
];

/**
 * About CleanConnect Page (Module 1).
 * Content directly aligned with SRS v1.0 Sections 1, 2, and 3.
 */
export function AboutPage() {
  return (
    <div className="space-y-12">
      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
          <p className="text-xs font-semibold text-[#0F766E]">About CleanConnect</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] headline-balance">
            A Centralized Platform for Civic Cleanliness
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            CleanConnect is a smart waste management and complaint tracking web application designed
            to connect citizens, municipal authorities, cleaning staff, NGOs, and administrators
            around one reliable, transparent workflow.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/report">
              <Button variant="primary">
                Report Waste
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/how-it-works">
              <Button variant="secondary">How It Works</Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <EvidenceImage
            src={TEAM_IMAGE}
            alt="Municipal team and neighborhood residents working together on waste management"
            className="w-full h-full min-h-[260px] max-h-[360px] rounded-xl object-cover border border-slate-200"
          />
        </div>
      </section>

      {/* Problem & Approach */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          title="The Problem We Address"
          subtitle="Core civic challenges identified in the CleanConnect specification."
        >
          <ul className="space-y-3 text-sm text-[#475569] leading-relaxed">
            {PROBLEMS_SOLVED.map((item, idx) => (
              <li key={item} className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-[#0F766E] tabular-nums mt-0.5">
                  0{idx + 1}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="Our Guiding Principle"
          subtitle="Reliable core workflow before advanced smart-city add-ons."
        >
          <div className="space-y-4 text-sm text-[#475569] leading-relaxed">
            <p>
              CleanConnect focuses first on completing the full complaint cycle reliably:
              <strong className="text-[#0F172A]">
                {' '}
                Report, Verify, Assign, Clean, Upload Evidence, Resolve, and Notify.
              </strong>
            </p>
            <p>
              Future phases can layer on interactive hotspot mapping, automated category tagging,
              and multi-municipality coordination without rewriting the core frontend architecture.
            </p>
          </div>
        </Card>
      </section>

      {/* Roles Directory */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">Who Uses CleanConnect</h2>
          <p className="text-sm text-[#475569]">
            Five distinct user roles keep every responsibility clear and properly scoped.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {USER_ROLES.map((role) => (
            <article
              key={role.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-[#0F172A]">{role.title}</h3>
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    role.id === 'citizen' ? 'text-[#0F766E]' : 'text-[#475569]'
                  }`}
                >
                  {role.status}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{role.summary}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
