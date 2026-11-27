import React, { useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, Globe, Search, XCircle } from 'lucide-react';
import MetricCard from '../components/common/MetricCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { WEBSITES_DATA } from '../data/mockData';

export function WebsitesPage() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = WEBSITES_DATA.filter((site) => {
    const matchesText =
      site.name.toLowerCase().includes(query.toLowerCase()) ||
      site.url.toLowerCase().includes(query.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || site.state === statusFilter;
    return matchesText && matchesStatus;
  });

  const healthyCount = WEBSITES_DATA.filter((s) => s.state === 'healthy').length;
  const criticalCount = WEBSITES_DATA.filter((s) => s.state === 'critical').length;
  const avgResponse = Math.round(
    WEBSITES_DATA.reduce((acc, s) => acc + s.responseTimeMs, 0) /
      WEBSITES_DATA.length
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Monitored Websites"
          value={WEBSITES_DATA.length}
          subtitle="Active HTTP(S) endpoints"
          icon={Globe}
          tone="blue"
        />
        <MetricCard
          title="Healthy Endpoints"
          value={healthyCount}
          subtitle="Returning HTTP 200 OK"
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          title="Critical Alerts"
          value={criticalCount}
          subtitle="HTTP 5xx or timeout"
          icon={XCircle}
          tone="red"
        />
        <MetricCard
          title="Mean Response Time"
          value={`${avgResponse} ms`}
          subtitle="Across all monitored URLs"
          icon={Clock}
          tone="blue"
        />
      </div>

      <SectionCard
        title="Monitored Websites"
        subtitle="Endpoint health, response latency, and recent check history"
        noPadding
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter websites..."
                className="rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
              {['all', 'healthy', 'critical'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  className={`rounded-lg px-2.5 py-1 capitalize transition-colors ${
                    statusFilter === f
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Website Name</th>
                <th className="px-6 py-3.5">Website URL</th>
                <th className="px-6 py-3.5">HTTP Status</th>
                <th className="px-6 py-3.5">Response Time</th>
                <th className="px-6 py-3.5">Last Checked</th>
                <th className="px-6 py-3.5">Uptime History (Last 20 Checks)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((site) => (
                <tr key={site.id} className="hover:bg-blue-50/30">
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {site.name}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-blue-600">
                      {site.url}
                      <ExternalLink className="h-3 w-3 opacity-60" />
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge
                      status={site.state}
                      label={site.statusText}
                      pulse={site.state === 'critical'}
                    />
                  </td>
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-700">
                    {site.responseTimeMs} ms
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {site.lastChecked}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1" title="Recent 20 checks">
                        {site.uptimeHistory.map((tick, index) => (
                          <span
                            key={`${site.id}-tick-${index}`}
                            className={`h-5 w-1.5 rounded-full ${
                              tick === 'up' ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-700">
                        {site.uptimePercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No websites match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

export default WebsitesPage;
