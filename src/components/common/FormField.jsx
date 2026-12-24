/**
 * Reusable accessible FormField wrapper.
 * Displays required marker (*), concise helper text, and inline error state.
 */
export function FormField({ id, label, required = false, helper, error, className = '', children }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-[#0F172A]">
        {label}
        {required && (
          <span className="ml-1 text-[#0F766E]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-red-700 leading-snug">
          {error}
        </p>
      ) : helper ? (
        <p className="text-xs text-[#475569] leading-snug">{helper}</p>
      ) : null}
    </div>
  );
}

export const INPUT_CLASSES =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors hover:border-slate-400 focus:border-[#0F766E] focus:outline-none min-h-[40px]';

export const INPUT_ERROR_CLASSES =
  'border-red-500 hover:border-red-600 focus:border-red-600';
