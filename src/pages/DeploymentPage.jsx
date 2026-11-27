import React, { useEffect, useState } from 'react';
import { Clock, Folder, Rocket, Terminal } from 'lucide-react';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { fetchDeploymentStatus } from '../services/api';

export function DeploymentPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    fetchDeploymentStatus()
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const isConnected = Boolean(data?.connected);
  const playbookStatus = loading
    ? 'Checking...'
    : data?.playbookStatus || 'Not Connected';
  const deploymentTimestamp = loading
    ? 'Checking...'
    : data?.deploymentTimestamp || 'Not Connected';
  const targetDirectory = loading
    ? 'Checking...'
    : data?.targetDirectory || '/usr/local/apache2/htdocs/';
  const executionResult = loading
    ? 'Checking...'
    : data?.executionResult || 'Not Connected';
  const badgeStatus = !isConnected
    ? 'warning'
    : executionResult === 'Success'
    ? 'healthy'
    : 'critical';

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          Backend API unreachable ({error}). Ansible status: Not Connected.
        </div>
      )}

      <SectionCard
        title="Ansible Playbook Deployment"
        subtitle={
          data?.websiteUrl
            ? `Target URL: ${data.websiteUrl}`
            : 'Latest automated deployment summary'
        }
        action={<StatusBadge status={badgeStatus} label={executionResult} />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Terminal className="h-4 w-4 text-blue-600" />
              Ansible Playbook Status
            </div>
            <p className="mt-2 font-mono text-sm font-bold text-navy-900">
              {playbookStatus}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {data?.message || 'Ansible integration is not connected yet.'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Clock className="h-4 w-4 text-blue-600" />
              Last Deployment Time
            </div>
            <p className="mt-2 font-mono text-sm font-bold text-navy-900">
              {deploymentTimestamp}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Folder className="h-4 w-4 text-blue-600" />
              Target Directory
            </div>
            <p className="mt-2 font-mono text-sm font-bold text-navy-900">
              {targetDirectory}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Rocket className="h-4 w-4 text-blue-600" />
              Deployment Result
            </div>
            <div className="mt-2">
              <StatusBadge status={badgeStatus} label={executionResult} />
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

export default DeploymentPage;
