import React, { useEffect, useState } from 'react';
import { Container, Globe, Rocket, Server } from 'lucide-react';
import MetricCard from '../components/common/MetricCard';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import {
  fetchActivityLogs,
  fetchDeploymentStatus,
  fetchHealthStatus,
  fetchInfrastructureStatus,
  fetchMonitoringStatus,
} from '../services/api';

function formatEventTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function DashboardOverview() {
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [health, setHealth] = useState(null);
  const [infra, setInfra] = useState(null);
  const [deployment, setDeployment] = useState(null);
  const [monitoring, setMonitoring] = useState(null);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      setLoading(true);
      const results = await Promise.allSettled([
        fetchHealthStatus(),
        fetchInfrastructureStatus(),
        fetchDeploymentStatus(),
        fetchMonitoringStatus(),
        fetchActivityLogs(),
      ]);

      if (!active) return;

      const [healthRes, infraRes, deployRes, monRes, activityRes] = results;
      const anyFulfilled = results.some((r) => r.status === 'fulfilled');

      setApiError(!anyFulfilled);
      setHealth(healthRes.status === 'fulfilled' ? healthRes.value : null);
      setInfra(infraRes.status === 'fulfilled' ? infraRes.value : null);
      setDeployment(deployRes.status === 'fulfilled' ? deployRes.value : null);
      setMonitoring(monRes.status === 'fulfilled' ? monRes.value : null);
      setActivities(
        activityRes.status === 'fulfilled' ? activityRes.value.events || [] : []
      );
      setLoading(false);
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      id: 'web-server',
      title: 'Web Server Status',
      icon: Server,
      value: loading
        ? 'Checking...'
        : health?.serverRunning
        ? 'Backend Online'
        : 'Not Connected',
      detail: loading
        ? 'Connecting to /api/health'
        : health?.serverRunning
        ? `Express API running (uptime ${health.uptimeSeconds ?? 0}s)`
        : 'Backend API unreachable on port 5000',
      tone: health?.serverRunning ? 'green' : 'red',
      status: health?.serverRunning ? 'healthy' : 'critical',
      badgeLabel: health?.serverRunning ? 'Online' : 'Offline',
    },
    {
      id: 'docker-container',
      title: 'Docker Container Status',
      icon: Container,
      value: loading ? 'Checking...' : infra?.containerStatus || 'Not Connected',
      detail: loading
        ? 'Checking /api/infrastructure/status'
        : infra?.connected && infra?.verified
        ? `${infra.apacheContainerName} (Port ${infra.websitePort})`
        : infra?.message || 'Terraform / Docker not connected',
      tone: infra?.verified
        ? 'green'
        : String(infra?.containerStatus || '').startsWith('Stopped')
        ? 'red'
        : 'slate',
      status: infra?.verified
        ? 'healthy'
        : String(infra?.containerStatus || '').startsWith('Stopped')
        ? 'critical'
        : 'warning',
      badgeLabel: infra?.containerStatus || 'Not Connected',
    },
    {
      id: 'http-response',
      title: 'HTTP Response Status',
      icon: Globe,
      value: loading
        ? 'Checking...'
        : !monitoring
        ? 'Not Connected'
        : monitoring.httpStatusCode
        ? `${monitoring.httpStatusCode}`
        : 'DOWN',
      detail: loading
        ? 'Probing configured website URL'
        : !monitoring
        ? 'Backend monitoring API unavailable'
        : monitoring.responseTimeMs !== null
        ? `${monitoring.httpStatusText} · ${monitoring.responseTimeMs} ms`
        : `${monitoring.httpStatusText} (${monitoring.targetUrl})`,
      tone: !monitoring
        ? 'slate'
        : monitoring.available
        ? 'green'
        : 'red',
      status: !monitoring
        ? 'warning'
        : monitoring.available
        ? 'healthy'
        : 'critical',
      badgeLabel: !monitoring ? 'Not Connected' : monitoring.status,
    },
    {
      id: 'last-deployment',
      title: 'Last Deployment Status',
      icon: Rocket,
      value: loading
        ? 'Checking...'
        : deployment?.executionResult || 'Not Connected',
      detail: loading
        ? 'Checking /api/deployment/status'
        : deployment?.connected
        ? `${deployment.playbookName} · ${deployment.deploymentTimestamp}`
        : 'Ansible integration not connected',
      tone: !deployment?.connected
        ? 'slate'
        : deployment.executionResult === 'Success'
        ? 'green'
        : 'red',
      status: !deployment?.connected
        ? 'warning'
        : deployment.executionResult === 'Success'
        ? 'healthy'
        : 'critical',
      badgeLabel: deployment?.executionResult || 'Not Connected',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Four Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <MetricCard
              key={item.id}
              title={item.title}
              value={item.value}
              subtitle={item.detail}
              icon={Icon}
              tone={item.tone}
              badge={<StatusBadge status={item.status} label={item.badgeLabel} />}
            />
          );
        })}
      </div>

      {/* Small Recent Activity Section */}
      <SectionCard
        title="Recent Activity"
        subtitle="Recent backend and HTTP monitoring events"
        noPadding
      >
        {loading ? (
          <div className="px-6 py-6 text-sm text-slate-500">
            Loading recent activity from backend...
          </div>
        ) : apiError ? (
          <div className="px-6 py-6 text-sm text-rose-600">
            Backend API is not connected. Start the Express server on port 5000
            to view live activity events.
          </div>
        ) : activities.length === 0 ? (
          <div className="px-6 py-6 text-sm text-slate-500">
            No activity events recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {activities.slice(0, 6).map((entry) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700">
                    {entry.tool}
                  </span>
                  <span className="font-medium text-slate-800">
                    {entry.event}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge
                    status={entry.status}
                    label={entry.status === 'healthy' ? 'OK' : 'DOWN'}
                  />
                  <span className="text-xs text-slate-500">
                    {formatEventTime(entry.timestamp)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}

export default DashboardOverview;
