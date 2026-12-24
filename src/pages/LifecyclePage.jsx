import { Card } from '../components/common/Card';
import { LIFECYCLE_STATES, USER_ROLES, WASTE_CATEGORIES } from '../data/constants';

/**
 * Educational overview of CleanConnect's 8-state complaint lifecycle,
 * 6 waste categories, and 5 role-based modules from SRS v1.0.
 */
export function LifecyclePage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1 max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] headline-balance">
          Workflow Lifecycle &amp; System Roles
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          CleanConnect enforces an auditable path from initial citizen report through verified
          after-cleaning evidence.
        </p>
      </div>

      {/* 8-State Workflow Table */}
      <Card
        title="8-State Complaint Lifecycle"
        subtitle="Every status transition is recorded in the complaint audit history (SRS FR-07)."
      >
        <ol className="divide-y divide-slate-200">
          {LIFECYCLE_STATES.map((state) => (
            <li
              key={state.key}
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3 sm:w-52 shrink-0">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F0FDFA] text-[#0F766E] text-xs font-semibold tabular-nums shrink-0">
                  {state.step}
                </span>
                <span className="text-sm font-semibold text-[#0F172A]">{state.label}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {state.description}
              </p>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 6 Waste Categories */}
        <Card
          title="Supported Waste Categories"
          subtitle="Standardized classification for accurate municipal dispatch (SRS Section 4.1)."
        >
          <ul className="divide-y divide-slate-200">
            {WASTE_CATEGORIES.map((category, index) => (
              <li key={category} className="flex items-center justify-between py-3 first:pt-0 last:pb-0 text-sm">
                <span className="text-[#0F172A] font-medium">{category}</span>
                <span className="font-mono text-xs text-[#475569] tabular-nums">
                  0{index + 1}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* System Roles Foundation */}
        <Card
          title="User Roles & Roadmap"
          subtitle="Frontend architecture is structured to add role-based dashboards in upcoming steps."
        >
          <ul className="divide-y divide-slate-200">
            {USER_ROLES.map((role) => (
              <li key={role.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#0F172A]">{role.title}</span>
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      role.id === 'citizen' ? 'text-[#0F766E]' : 'text-[#475569]'
                    }`}
                  >
                    {role.status}
                  </span>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">{role.summary}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
