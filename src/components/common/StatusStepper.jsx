import { Check, X } from 'lucide-react';
import { ACTIVE_STEPPER_STATES, STATUS_STYLES } from '../../data/constants';

/**
 * Refined horizontal connected timeline for all 8 SRS FR-07 complaint lifecycle states.
 * Steps 1–7 display as connected milestone nodes; State 8 (Rejected) displays cleanly as the alternate outcome.
 */
export function StatusStepper({ currentStatus }) {
  const isRejected = currentStatus === 'rejected';
  const currentIndex = ACTIVE_STEPPER_STATES.findIndex((s) => s.key === currentStatus);
  const currentMeta = STATUS_STYLES[currentStatus] || STATUS_STYLES.submitted;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#0F172A]">8-State Complaint Lifecycle</h3>
        <span className={`text-xs font-semibold ${currentMeta.textClass}`}>
          Current stage: {currentMeta.label}
        </span>
      </div>

      {isRejected ? (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3.5 text-xs text-red-900">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <div className="space-y-0.5">
            <p className="font-semibold">8. Rejected</p>
            <p className="text-red-800 leading-relaxed">
              This complaint was marked invalid or duplicate. Review the audit history below for the
              documented reason.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <ol className="flex items-start min-w-[680px] gap-0">
            {ACTIVE_STEPPER_STATES.map((state, idx) => {
              const isCompleted = currentIndex >= 0 && idx < currentIndex;
              const isCurrent = idx === currentIndex;
              const isLast = idx === ACTIVE_STEPPER_STATES.length - 1;

              return (
                <li key={state.key} className="relative flex-1 flex flex-col items-center text-center px-1">
                  {/* Connecting horizontal line */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-3.5 left-1/2 w-full h-0.5 transition-colors ${
                        isCompleted ? 'bg-[#0F766E]' : 'bg-slate-200'
                      }`}
                    />
                  )}

                  {/* Step Circle */}
                  <span
                    className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-all ${
                      isCurrent
                        ? 'bg-[#0F766E] text-white ring-4 ring-[#0F766E]/15'
                        : isCompleted
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-white border-2 border-slate-300 text-[#475569]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      state.step
                    )}
                  </span>

                  <span
                    className={`mt-2 text-[11px] leading-tight whitespace-nowrap ${
                      isCurrent
                        ? 'font-semibold text-[#0F766E]'
                        : isCompleted
                        ? 'font-medium text-[#0F172A]'
                        : 'font-medium text-[#64748B]'
                    }`}
                  >
                    {state.label}
                  </span>
                </li>
              );
            })}

            {/* State 8 Branch */}
            <li
              className="flex flex-col items-center text-center pl-4 ml-2 border-l border-dashed border-slate-300 shrink-0"
              title="Alternate terminal outcome when a complaint is invalid or duplicate"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-[11px] font-semibold text-slate-400 tabular-nums">
                8
              </span>
              <span className="mt-2 text-[11px] font-medium text-slate-400 whitespace-nowrap">
                Rejected
              </span>
            </li>
          </ol>
        </div>
      )}
    </div>
  );
}
