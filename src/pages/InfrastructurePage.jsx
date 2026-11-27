import React, { useEffect, useState } from 'react';
import { Container, Globe, Layers, Network } from 'lucide-react';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { fetchInfrastructureStatus } from '../services/api';

export function InfrastructurePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    fetchInfrastructureStatus()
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

  const terraformStatus = loading
    ? 'Checking...'
    : data?.terraformStatus || 'Not Connected';
  const terraformHealthy = Boolean(data?.connected && data?.verified);
  const containerStatus = loading
    ? 'Checking...'
    : data?.containerStatus || 'Not Connected';
  const containerHealthy = Boolean(
    data?.verified && data?.containerStatus === 'Running'
  );
  const containerBadgeStatus = containerHealthy
    ? 'healthy'
    : String(containerStatus).startsWith('Stopped')
    ? 'critical'
    : 'warning';
  const containerName = loading
    ? 'Checking...'
    : data?.apacheContainerName || 'Not Connected';
  const dockerNetworkName = loading
    ? 'Checking...'
    : data?.dockerNetworkName || 'Not Connected';
  const websitePort = loading ? '—' : data?.websitePort || '8081';

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          Backend API unreachable ({error}). Showing unverified state: Not
          Connected.
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {/* Terraform Provisioning Status */}
        <SectionCard
          title="Terraform Provisioning"
          subtitle="Infrastructure-as-code state"
          action={
            <StatusBadge
              status={terraformHealthy ? 'healthy' : 'warning'}
              label={terraformStatus}
            />
          }
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-navy-900">
                Status: {terraformStatus}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {data?.message ||
                  'Terraform is not connected yet. Resources are not verified.'}
              </p>
            </div>
          </div>
        </SectionCard>

        {/* Docker Container Status */}
        <SectionCard
          title="Docker Container"
          subtitle="Apache container & network configuration"
          action={
            <StatusBadge
              status={containerBadgeStatus}
              label={containerStatus}
            />
          }
        >
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5">
              <span className="flex items-center gap-2 text-slate-600">
                <Container className="h-4 w-4 text-blue-600" />
                Apache Container Name
              </span>
              <span className="font-mono font-semibold text-navy-900">
                {containerName}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5">
              <span className="flex items-center gap-2 text-slate-600">
                <Network className="h-4 w-4 text-blue-600" />
                Docker Network
              </span>
              <span className="font-mono font-semibold text-navy-900">
                {dockerNetworkName}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5">
              <span className="flex items-center gap-2 text-slate-600">
                <Globe className="h-4 w-4 text-blue-600" />
                Website Port
              </span>
              <span className="font-mono font-semibold text-navy-900">
                {websitePort}
              </span>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

export default InfrastructurePage;
