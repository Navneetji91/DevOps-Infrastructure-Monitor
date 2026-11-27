import React, { useState } from 'react';
import { CheckCircle2, Sliders } from 'lucide-react';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';

export function SettingsPage() {
  const [checkInterval, setCheckInterval] = useState('30');
  const [cpuThreshold, setCpuThreshold] = useState('85');
  const [responseThreshold, setResponseThreshold] = useState('250');
  const [nagiosEndpoint, setNagiosEndpoint] = useState('http://localhost:8082/nagios');
  const [terraformWorkspace, setTerraformWorkspace] = useState('netscope-prod');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Monitoring & Platform Preferences"
        subtitle="Configure mock thresholds and tool endpoints (frontend prototype settings)"
        action={
          savedNotice ? (
            <StatusBadge status="healthy" label="Preferences Updated (Local)" />
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Sliders className="h-3.5 w-3.5 text-blue-600" />
              No authentication required
            </span>
          )
        }
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="check-interval"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Nagios Check Interval (Seconds)
              </label>
              <select
                id="check-interval"
                value={checkInterval}
                onChange={(e) => setCheckInterval(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="15">Every 15 seconds</option>
                <option value="30">Every 30 seconds</option>
                <option value="60">Every 60 seconds</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="cpu-threshold"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Critical CPU Threshold (%)
              </label>
              <input
                id="cpu-threshold"
                type="number"
                min="50"
                max="100"
                value={cpuThreshold}
                onChange={(e) => setCpuThreshold(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="response-threshold"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                HTTP Response Latency Alert (ms)
              </label>
              <input
                id="response-threshold"
                type="number"
                min="50"
                max="2000"
                value={responseThreshold}
                onChange={(e) => setResponseThreshold(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="tf-workspace"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Terraform Workspace Name
              </label>
              <input
                id="tf-workspace"
                type="text"
                value={terraformWorkspace}
                onChange={(e) => setTerraformWorkspace(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-mono text-sm text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="nagios-url"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Nagios Core Web Interface URL (Planned)
              </label>
              <input
                id="nagios-url"
                type="url"
                value={nagiosEndpoint}
                onChange={(e) => setNagiosEndpoint(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-mono text-sm text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Changes apply to current browser session only (mock mode).
            </p>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}

export default SettingsPage;
