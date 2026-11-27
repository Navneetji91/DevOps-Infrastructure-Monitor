import React from 'react';

const TONE_MAP = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  red: 'bg-rose-50 text-rose-600 border-rose-100',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

/**
 * Reusable dashboard KPI card with subtle border, icon pill, and helper note.
 */
export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  badge = null,
}) {
  const iconBox = TONE_MAP[tone] || TONE_MAP.blue;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-all duration-200 hover:border-blue-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconBox}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtitle || badge) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {subtitle && <span className="text-slate-500">{subtitle}</span>}
          {badge}
        </div>
      )}
    </div>
  );
}

export default MetricCard;
