import { env } from '../config/env.js';
import { recordActivity } from './activityService.js';
import { getNagiosStatus } from './nagiosService.js';

async function probeWebsiteHttp() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.monitorTimeoutMs);
  const startedAt = performance.now();

  let available = false;
  let httpStatusCode = null;
  let httpStatusText = 'Unreachable';
  let responseTimeMs = null;
  let status = 'DOWN';
  let errorDetail = null;

  try {
    const response = await fetch(env.monitorTargetUrl, {
      method: 'GET',
      signal: controller.signal,
    });

    responseTimeMs = Math.max(1, Math.round(performance.now() - startedAt));
    httpStatusCode = response.status;
    httpStatusText = `${response.status} ${response.statusText || ''}`.trim();
    available = response.ok;
    status = response.ok ? 'UP' : 'DOWN';

    recordActivity({
      tool: 'Monitoring',
      category: 'monitoring',
      event: `HTTP check ${status} on ${env.monitorTargetUrl} (${httpStatusText} · ${responseTimeMs} ms)`,
      status: available ? 'healthy' : 'critical',
      signature: `http-${status}-${httpStatusCode}`,
    });
  } catch (err) {
    const code =
      err.name === 'AbortError'
        ? `Timeout after ${env.monitorTimeoutMs} ms`
        : err.cause?.code || err.message || 'Connection failed';

    errorDetail = code;
    httpStatusText = `Unreachable (${code})`;
    available = false;
    status = 'DOWN';

    recordActivity({
      tool: 'Monitoring',
      category: 'monitoring',
      event: `HTTP check DOWN on ${env.monitorTargetUrl} (${code})`,
      status: 'critical',
      signature: `http-DOWN-${code}`,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  return {
    available,
    httpStatusCode,
    httpStatusText,
    responseTimeMs,
    status,
    errorDetail,
  };
}

/**
 * Combines a real HTTP health check against MONITOR_TARGET_URL (port 8081)
 * with live Nagios Core status from nagiosService.
 */
export async function getMonitoringStatus() {
  const [httpProbe, nagios] = await Promise.all([
    probeWebsiteHttp(),
    getNagiosStatus(),
  ]);

  return {
    targetUrl: env.monitorTargetUrl,
    available: httpProbe.available,
    httpStatusCode: httpProbe.httpStatusCode,
    httpStatusText: httpProbe.httpStatusText,
    responseTimeMs: httpProbe.responseTimeMs ?? nagios.responseTimeMs ?? null,
    lastChecked: new Date().toISOString(),
    status: httpProbe.status,

    nagiosConnected: nagios.connected,
    nagiosReachable: nagios.reachable,
    nagiosAuthRequired: nagios.authRequired,
    nagiosAuthFailed: nagios.authFailed,
    nagiosStatus: nagios.nagiosStatus,
    nagiosDashboardUrl: nagios.nagiosDashboardUrl,
    nagiosLastCheck: nagios.lastCheck,
    nagiosMessage: nagios.message,
    serviceState: nagios.serviceState,
    apacheServiceState: nagios.apacheServiceState,
    serviceSummary: nagios.serviceSummary,
    services: nagios.services,

    error: httpProbe.errorDetail,
  };
}
