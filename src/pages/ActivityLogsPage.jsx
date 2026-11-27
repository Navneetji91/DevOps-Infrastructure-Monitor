import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Layers,
  Search,
  Workflow,
} from 'lucide-react';
import MetricCard from '../components/common/MetricCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { ACTIVITY_LOGS } from '../data/mockData';

const CATEGORIES = ['All', 'Deployment', 'Infrastructure', 'Failure', 'Recovery'];

export function ActivityLogsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = ACTIVITY_LOGS.filter((log) => {
    const matchesCat =
      selectedCategory === 'All' || log.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      log.title.toLowerCase().includes(q) ||
      log.source.toLowerCase().includes(q) ||
      log.target.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const deploymentCount = ACTIVITY_LOGS.filter((l) => l.category === 'Deployment').length;
  const infraCount = ACTIVITY_LOGS.filter((l) => l.category === 'Infrastructure').length;
  const failureCount = ACTIVITY_LOGS.filter((l) => l.category === 'Failure').length;
  const recoveryCount = ACTIVITY_LOGS.filter((l) => l.category === 'Recovery').length;

  return (
    <div className="space-y-6">
      {/* Category Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Deployment Events"
          value={deploymentCount}
          subtitle="Ansible playbook executions"
          icon={Workflow}
          tone="blue"
        />
        <MetricCard
          title="Infrastructure Changes"
          value={infraCount}
          subtitle="Terraform & Docker updates"
          icon={Layers}
          tone="blue"
        />
        <MetricCard
          title="Website Failures"
          value={failureCount}
          subtitle="Critical HTTP / container alerts"
          icon={AlertTriangle}
          tone="red"
        />
        <MetricCard
          title="Recovery Events"
          value={recoveryCount}
          subtitle="Restored services & checks"
          icon={CheckCircle2}
          tone="green"
        />
      </div>

      {/* Filterable Activity Log Feed */}
      <SectionCard
        title="Platform Activity Logs"
        subtitle="Deployment events, infrastructure changes, website failures, and recoveries"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search logs..."
                className="rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-700 focus:border-blue-400 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        }
      >
        {/* Category Tabs */}
        <div className="mb-5 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                selectedCategory === category
                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/50 p-4 transition-colors hover:border-blue-200 hover:bg-white sm:flex-row sm:items-start"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    log.status === 'critical'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-blue-50 text-blue-600'
                  }`}
                >
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {log.title}
                    </span>
                    <StatusBadge
                      status={log.status}
                      label={log.category}
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {log.details}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span>
                      Source:{' '}
                      <strong className="font-mono text-slate-700">
                        {log.source}
                      </strong>
                    </span>
                    <span>
                      Target:{' '}
                      <strong className="font-mono text-slate-700">
                        {log.target}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-left sm:text-right">
                <p className="text-xs font-semibold text-slate-700">
                  {log.relativeTime}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  {log.timestamp}
                </p>
              </div>
            </div>
          ))}

          {filteredLogs.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
              No activity log entries match your filter.
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}

export default ActivityLogsPage;
