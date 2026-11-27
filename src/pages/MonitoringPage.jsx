import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Clock,
  ExternalLink,
  Gauge,
  Globe,
  RefreshCw,
  Server,
} from 'lucide-react';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import { fetchMonitoringStatus } from '../services/api';

function formatTimestamp(isoString) {
  if (!isoString) return 'Not Checked';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString();
}

function mapNagiosStateToBadge(state) {
  switch (String(state || '').toUpperCase()) {
    case 'OK':
    case 'RUNNING':
      return 'healthy';
    case 'CRITICAL':
    case 'AUTHENTICATION FAILED':
      return 'critical';
    case 'WARNING':
    case 'AUTH REQUIRED':
    case 'NOT CONNECTED':
    case 'UNKNOWN':
    default:
      return 'warning';
  }
}

export function MonitoringPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadMonitoring = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchMonitoringStatus();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMonitoring();
  }, [loadMonitoring]);

  const nagiosStatus = loading
    ? 'Checking...'
    : error
    ? 'Not Connected'
    : data?.nagiosStatus || 'Not Connected';
  const nagiosConnected = Boolean(!error && data?.nagiosConnected);

  const apacheServiceStatus = loading
    ? 'Checking...'
    : error
    ? 'Unknown'
    : data?.apacheServiceState || 'Unknown';

  const httpStatusLabel = loading
    ? 'Checking...'
    : error
    ? 'Backend Not Connected'
    : `${data?.status || 'DOWN'} (${data?.httpStatusText || 'Unreachable'})`;

  const httpHealthy = Boolean(!error && data?.available);

  const responseTimeLabel = loading
    ? 'Checking...'
    : error || data?.responseTimeMs === null || data?.responseTimeMs === undefined
    ? 'Unavailable'
    : `${data.responseTimeMs} ms`;

  const lastCheckLabel = loading
    ? 'Checking...'
    : error
    ? 'Unavailable'
    : formatTimestamp(data?.lastChecked);

  const nagiosDashboardUrl = data?.nagiosDashboardUrl || 'http://localhost:8082';

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          Could not reach backend monitoring API ({error}). Start the Express
          backend on port 5000 to run live HTTP and Nagios checks.
        </div>
      )}

      <SectionCard
        title="Nagios Core Monitoring"
        subtitle={
          data?.targetUrl
            ? `Live HTTP probe target: ${data.targetUrl}`
            : 'Nagios Core, Apache service, and website HTTP check status'
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadMonitoring}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-700 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              Check Now
            </button>
            <a
              href={nagiosDashboardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
            >
              Open Nagios Dashboard
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Activity className="h-4 w-4 text-blue-600" />
              Nagios Core Status
            </div>
            <div className="mt-2.5">
              <StatusBadge
                status={
                  nagiosConnected
                    ? 'healthy'
                    : mapNagiosStateToBadge(nagiosStatus)
                }
                label={nagiosStatus}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Server className="h-4 w-4 text-blue-600" />
              Apache Service Status
            </div>
            <div className="mt-2.5">
              <StatusBadge
                status={mapNagiosStateToBadge(apacheServiceStatus)}
                label={apacheServiceStatus}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Globe className="h-4 w-4 text-blue-600" />
              Website HTTP Status
            </div>
            <div className="mt-2.5">
              <StatusBadge
                status={error ? 'warning' : httpHealthy ? 'healthy' : 'critical'}
                label={httpStatusLabel}
              />
            </div>
            {!loading && !error && data?.serviceState && (
              <p className="mt-2 text-xs text-slate-500">
                Nagios state:{' '}
                <span className="font-semibold text-slate-700">
                  {data.serviceState}
                </span>
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Gauge className="h-4 w-4 text-blue-600" />
              Response Time
            </div>
            <p className="mt-2 font-mono text-lg font-bold text-navy-900">
              {responseTimeLabel}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Clock className="h-4 w-4 text-blue-600" />
              Last Monitoring Check
            </div>
            <p className="mt-2 font-mono text-sm font-semibold text-navy-900">
              {lastCheckLabel}
            </p>
            {data?.nagiosLastCheck && (
              <p className="mt-1 text-xs text-slate-500">
                Nagios Core last check: {formatTimestamp(data.nagiosLastCheck)}
              </p>
            )}
          </div>
        </div>

        {!loading && !error && data?.nagiosMessage && (
          <p className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
            {data.nagiosMessage}
          </p>
        )}
      </SectionCard>
    </div>
  );
}

export default MonitoringPage;
