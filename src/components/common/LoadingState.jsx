import { Check, Loader2 } from 'lucide-react';
import { PIPELINE_STAGES } from '../../data/constants';

/**
 * Accessible Loading State (aria-busy="true") showing the 4 validation & save stages
 * alongside layout-preserving skeleton blocks. Matches UI Design Screen 2.
 */
export function LoadingState({ currentStep = 3, progress = 68 }) {
  const activeStage =
    PIPELINE_STAGES.find((stage) => stage.id === currentStep) || PIPELINE_STAGES[2];

  return (
    <div aria-busy="true" aria-live="polite" className="space-y-6 py-2">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <Loader2
              className="w-4 h-4 text-[#0F766E] animate-spin shrink-0"
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-[#0F172A] truncate">
              {activeStage.label}
            </span>
          </div>
          <span className="text-xs font-mono text-[#475569] tabular-nums shrink-0">
            {progress}%
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-[#0F766E] transition-all duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
          />
        </div>
      </div>

      <ol className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        {PIPELINE_STAGES.map((stage) => {
          const isComplete = stage.id < currentStep;
          const isCurrent = stage.id === currentStep;
          return (
            <li
              key={stage.id}
              className={`flex items-center gap-3 px-4 py-3 text-xs sm:text-sm ${
                isCurrent ? 'bg-[#F0FDFA] text-[#0F172A] font-medium' : 'bg-white text-[#475569]'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                  isComplete
                    ? 'bg-[#0F766E] text-white'
                    : isCurrent
                    ? 'border-2 border-[#0F766E] text-[#0F766E]'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {isComplete ? <Check className="w-3 h-3" aria-hidden="true" /> : stage.id}
              </span>
              <span className="leading-snug">{stage.label}</span>
            </li>
          );
        })}
      </ol>

      {/* Layout-preserving skeleton metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1" aria-hidden="true">
        {[1, 2, 3].map((slot) => (
          <div key={slot} className="rounded-lg bg-slate-100 h-20 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
