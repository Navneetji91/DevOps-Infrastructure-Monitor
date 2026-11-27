import React from 'react';

/**
 * Consistent rounded container card for dashboard charts, tables, and panels.
 */
export function SectionCard({
  title,
  subtitle,
  action = null,
  children,
  className = '',
  noPadding = false,
}) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-soft ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            {title && (
              <h2 className="text-base font-bold text-slate-900">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>{children}</div>
    </section>
  );
}

export default SectionCard;
