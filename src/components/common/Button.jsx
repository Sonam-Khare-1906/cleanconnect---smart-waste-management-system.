/**
 * Reusable Button component with refined hover, press, and focus feedback.
 */
const VARIANT_CLASSES = {
  primary:
    'bg-[#0F766E] text-white shadow-[0_1px_2px_rgba(15,118,110,0.22)] hover:bg-[#115E59] hover:shadow-[0_4px_12px_-2px_rgba(15,118,110,0.28)] active:scale-[0.985] disabled:bg-slate-300 disabled:text-slate-600 disabled:shadow-none',
  secondary:
    'bg-white text-[#0F172A] border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:bg-slate-50 hover:border-slate-300 active:scale-[0.985] disabled:text-slate-400',
  ghost:
    'bg-transparent text-[#475569] hover:text-[#0F172A] hover:bg-slate-100 active:scale-[0.985] disabled:text-slate-300',
  link: 'bg-transparent text-[#0F766E] hover:text-[#115E59] underline-offset-4 hover:underline p-0 min-h-0',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-1.5 text-xs min-h-[36px]',
  md: 'px-4 py-2 text-sm min-h-[40px]',
  lg: 'px-5.5 py-2.5 text-sm min-h-[44px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const isLink = variant === 'link';
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
        isLink ? '' : SIZE_CLASSES[size] || SIZE_CLASSES.md
      } ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
