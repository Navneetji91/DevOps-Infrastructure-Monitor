import React from 'react';
import { Info } from 'lucide-react';

/**
 * Status notice explaining live backend connectivity vs unconfigured DevOps integrations.
 */
export function MockDataNotice({ compact = false }) {
  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 px-3 py-1 text-xs font-medium text-blue-700">
        <Info className="h-3.5 w-3.5 text-blue-600" />
        Backend API Mode
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-gradient-to-r from-blue-50/90 to-slate-50 px-4 py-2.5 text-xs text-slate-700">
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0 text-blue-600" />
        <span>
          <strong className="font-semibold text-slate-900">
            Stage 2 API Integration:
          </strong>{' '}
          Connected to the Netscope Express backend for health and live HTTP
          checks. Unconfigured Terraform, Ansible, and Nagios Core integrations
          display <strong className="font-semibold">Not Connected</strong>.
        </span>
      </div>
      <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-blue-700 ring-1 ring-blue-100">
        API_STAGE_2
      </span>
    </div>
  );
}

export default MockDataNotice;
