import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Reusable Netscope brand mark with clean geometric scope + server node emblem.
 */
export function Logo({ to = '/', size = 'md', subtitle = null }) {
  const iconSizes = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-9 w-9 rounded-xl',
    lg: 'h-11 w-11 rounded-xl',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const content = (
    <div className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSizes[size]} bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center shadow-sm shadow-blue-600/25 transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5 text-white"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="7" className="opacity-90" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSizes[size]} font-bold tracking-tight text-slate-900`}>
          Net<span className="text-blue-600">scope</span>
        </span>
        {subtitle && (
          <span className="mt-0.5 text-[11px] font-medium text-slate-500">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}

export default Logo;
