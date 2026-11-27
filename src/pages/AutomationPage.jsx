import React, { useState } from 'react';
import { CheckCircle2, Clock, Play, Terminal, Workflow, XCircle } from 'lucide-react';
import MetricCard from '../components/common/MetricCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { ANSIBLE_STATUS, PLAYBOOK_HISTORY } from '../data/mockData';

export function AutomationPage() {
  const [filter, setFilter] = useState('all');

  const successCount = PLAYBOOK_HISTORY.filter((p) => p.status === 'Success').length;
  const failedCount = PLAYBOOK_HISTORY.filter((p) => p.status === 'Failed').length;

  const filteredPlaybooks = PLAYBOOK_HISTORY.filter((item) => {
    if (filter === 'all') return true;
    return item.status.toLowerCase() === filter;
  });

  return (
    <div className="space-y-6">
      {/* Ansible Deployment Status Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Ansible Controller"
          value={ANSIBLE_STATUS.controllerState}
          subtitle={ANSIBLE_STATUS.ansibleVersion}
          icon={Workflow}
          tone="green"
          badge={<StatusBadge status="healthy" label="Ready" />}
        />
        <MetricCard
          title="Successful Runs"
          value={successCount}
          subtitle={`Success rate ${ANSIBLE_STATUS.successRate}`}
          icon={CheckCircle2}
          tone="green"
        />
        <MetricCard
          title="Failed Runs"
          value={failedCount}
          subtitle="Requires inspection on api-prod-02"
          icon={XCircle}
          tone="red"
        />
        <MetricCard
          title="Last Execution"
          value={ANSIBLE_STATUS.lastExecutionTime}
          subtitle={`${ANSIBLE_STATUS.inventoryHosts} hosts in inventory`}
          icon={Clock}
          tone="blue"
        />
      </div>

      {/* Ansible Status Overview Panel */}
      <SectionCard
        title="Ansible Deployment Status"
        subtitle="Control node configuration and active inventory summary"
        action={
          <StatusBadge
            status={ANSIBLE_STATUS.statusHealth}
            label="Controller Online"
            pulse
          />
        }
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Latest Playbook
            </p>
            <p className="mt-1.5 font-mono text-sm font-bold text-slate-900">
              {PLAYBOOK_HISTORY[0].playbook}
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Completed {PLAYBOOK_HISTORY[0].lastExecuted}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Target Inventory
            </p>
            <p className="mt-1.5 text-sm font-bold text-slate-900">
              {ANSIBLE_STATUS.inventoryHosts} Managed Linux Nodes
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Groups: web_servers, api_servers, db_servers
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Latest Remediation Alert
            </p>
            <p className="mt-1.5 font-mono text-sm font-bold text-rose-700">
              restart-webhook-worker.yml
            </p>
            <p className="mt-1 text-xs text-rose-600">
              Failed 11 mins ago (2 failed tasks)
            </p>
          </div>
        </div>
      </SectionCard>

      {/* Playbook Execution History */}
      <SectionCard
        title="Playbook Execution History"
        subtitle="Deployment outcomes, task statistics, and execution timestamps"
        noPadding
        action={
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
            {['all', 'success', 'failed'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1 capitalize transition-colors ${
                  filter === tab
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Playbook</th>
                <th className="px-6 py-3.5">Target Hosts</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Task Summary</th>
                <th className="px-6 py-3.5">Duration</th>
                <th className="px-6 py-3.5">Triggered By</th>
                <th className="px-6 py-3.5 text-right">Last Execution Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPlaybooks.map((run) => (
                <tr key={run.id} className="hover:bg-blue-50/30">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-900">
                      <Terminal className="h-4 w-4 text-blue-600" />
                      {run.playbook}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">
                    {run.targetGroup}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge
                      status={run.health}
                      label={run.status}
                      pulse={run.health === 'critical'}
                    />
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">
                    <span className="text-emerald-700">ok={run.ok}</span>{' '}
                    <span className="text-blue-600">changed={run.changed}</span>{' '}
                    <span
                      className={
                        run.failed > 0
                          ? 'font-bold text-rose-600'
                          : 'text-slate-400'
                      }
                    >
                      failed={run.failed}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">
                    {run.duration}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      <Play className="h-3 w-3 text-blue-600" />
                      {run.triggeredBy}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-slate-500">
                    {run.lastExecuted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

export default AutomationPage;
