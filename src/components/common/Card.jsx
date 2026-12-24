/**
 * Elevated single-level Card container with crisp hairline border and subtle natural shadow.
 */
export function Card({ title, subtitle, action, className = '', children }) {
  return (
    <section className={`surface-card rounded-2xl overflow-hidden ${className}`}>
      {(title || subtitle || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-6 py-4.5 border-b border-slate-100 bg-slate-50/40">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[15px] font-semibold text-[#0F172A] leading-snug tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#475569] leading-relaxed">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </section>
  );
}
