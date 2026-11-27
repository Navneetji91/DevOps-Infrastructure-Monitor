import fs from 'fs/promises';
import { env } from '../config/env.js';
import { recordActivity } from './activityService.js';

const CGI_STATUS_MAP = {
  1: 'PENDING',
  2: 'OK',
  4: 'WARNING',
  8: 'UNKNOWN',
  16: 'CRITICAL',
};

const STATUS_DAT_STATE_MAP = {
  0: 'OK',
  1: 'WARNING',
  2: 'CRITICAL',
  3: 'UNKNOWN',
};

function toIsoTimestamp(rawTime) {
  if (!rawTime) return null;
  const num = Number(rawTime);
  if (!Number.isFinite(num) || num <= 0) return null;
  const ms = num > 1e12 ? num : num * 1000;
  return new Date(ms).toISOString();
}

function parseResponseTimeFromOutput(output = '') {
  const match = String(output).match(/in\s+([\d.]+)\s*second/i);
  if (match) {
    return Math.max(1, Math.round(Number(match[1]) * 1000));
  }
  const rtaMatch = String(output).match(/time=([\d.]+)\s*s/i);
  if (rtaMatch) {
    return Math.max(1, Math.round(Number(rtaMatch[1]) * 1000));
  }
  return null;
}

function normalizeServices(rawServices) {
  const findService = (keyword) =>
    rawServices.find((s) =>
      s.name.toLowerCase().includes(keyword.toLowerCase())
    );

  const websiteSvc = findService('Website HTTP Availability');
  const apacheSvc = findService('Apache Server Status');
  const latencySvc = findService('Response Time');

  const timestamps = rawServices
    .map((s) => s.lastCheck)
    .filter(Boolean)
    .sort()
    .reverse();

  const responseTimeMs =
    parseResponseTimeFromOutput(latencySvc?.pluginOutput) ??
    parseResponseTimeFromOutput(websiteSvc?.pluginOutput) ??
    null;

  return {
    serviceState: websiteSvc?.state || apacheSvc?.state || 'Unknown',
    apacheServiceState: apacheSvc?.state || 'Unknown',
    responseTimeMs,
    lastCheck: timestamps[0] || null,
    serviceSummary: {
      websiteAvailability: websiteSvc || null,
      apacheServerStatus: apacheSvc || null,
      httpResponseTime: latencySvc || null,
    },
    services: rawServices,
  };
}

/**
 * Queries Nagios Core statusjson.cgi using HTTP Basic Authentication
 * configured via NAGIOS_USERNAME and NAGIOS_PASSWORD environment variables.
 */
async function queryNagiosCgi() {
  const hasCredentials = Boolean(env.nagiosUsername && env.nagiosPassword);
  const headers = { Accept: 'application/json' };

  if (hasCredentials) {
    const token = Buffer.from(
      `${env.nagiosUsername}:${env.nagiosPassword}`
    ).toString('base64');
    headers.Authorization = `Basic ${token}`;
  }

  const cgiPaths = [
    '/nagios/cgi-bin/statusjson.cgi?query=servicelist&details=true',
    '/cgi-bin/nagios4/statusjson.cgi?query=servicelist&details=true',
  ];

  let lastReachableError = null;

  for (const cgiPath of cgiPaths) {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      env.monitorTimeoutMs
    );

    try {
      const url = `${env.nagiosUrl}${cgiPath}`;
      const response = await fetch(url, {
        method: 'GET',
        headers,
        signal: controller.signal,
      });

      if (response.status === 401 || response.status === 403) {
        return {
          reachable: true,
          authRequired: !hasCredentials,
          authFailed: hasCredentials,
          services: null,
          errorMessage: hasCredentials
            ? `Nagios Core rejected the configured credentials (HTTP ${response.status}). Verify NAGIOS_USERNAME and NAGIOS_PASSWORD in backend/.env.`
            : 'Nagios Core requires HTTP Basic Authentication. Set NAGIOS_USERNAME and NAGIOS_PASSWORD in backend/.env.',
        };
      }

      if (response.status === 404) {
        lastReachableError = `Nagios CGI endpoint not found at ${cgiPath} (HTTP 404).`;
        continue;
      }

      if (!response.ok) {
        return {
          reachable: true,
          authRequired: false,
          authFailed: false,
          services: null,
          errorMessage: `Nagios CGI returned HTTP ${response.status}.`,
        };
      }

      const json = await response.json().catch(() => null);
      if (!json || typeof json !== 'object') {
        return {
          reachable: true,
          authRequired: false,
          authFailed: false,
          services: null,
          errorMessage: 'Nagios CGI returned a non-JSON response.',
        };
      }

      if (
        json.result &&
        typeof json.result.type_code === 'number' &&
        json.result.type_code !== 0
      ) {
        return {
          reachable: true,
          authRequired: false,
          authFailed: false,
          services: null,
          errorMessage:
            json.result.message ||
            `Nagios CGI error (type_code ${json.result.type_code}).`,
        };
      }

      const hostServices = json?.data?.servicelist?.[env.nagiosHostName];
      if (!hostServices || typeof hostServices !== 'object') {
        return {
          reachable: true,
          authRequired: false,
          authFailed: false,
          services: [],
          errorMessage: `No services found in Nagios for host "${env.nagiosHostName}".`,
        };
      }

      const parsed = Object.entries(hostServices).map(([name, info]) => ({
        name,
        state:
          typeof info.status === 'number'
            ? CGI_STATUS_MAP[info.status] || 'UNKNOWN'
            : String(info.status || 'UNKNOWN').toUpperCase(),
        pluginOutput: info.plugin_output || '',
        lastCheck: toIsoTimestamp(info.last_check),
      }));

      return {
        reachable: true,
        authRequired: false,
        authFailed: false,
        services: parsed,
        errorMessage: null,
      };
    } catch (err) {
      if (err.name === 'AbortError') {
        return {
          reachable: false,
          authRequired: false,
          authFailed: false,
          services: null,
          errorMessage: `Nagios CGI request timed out after ${env.monitorTimeoutMs} ms.`,
        };
      }
      return {
        reachable: false,
        authRequired: false,
        authFailed: false,
        services: null,
        errorMessage: err.cause?.code || err.message || 'Nagios unreachable',
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    reachable: Boolean(lastReachableError),
    authRequired: false,
    authFailed: false,
    services: null,
    errorMessage:
      lastReachableError || 'Nagios CGI endpoint could not be reached.',
  };
}

/**
 * Optional fallback: parses Nagios status.dat if NAGIOS_STATUS_DAT_PATH is configured
 * or if running on Linux where /var/lib/nagios4/status.dat exists.
 */
async function queryNagiosStatusDat() {
  const candidates = [
    env.nagiosStatusDatPath,
    '/var/lib/nagios4/status.dat',
    '/var/cache/nagios4/status.dat',
  ].filter(Boolean);

  for (const filePath of candidates) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const blocks = content.match(/servicestatus\s*\{[\s\S]*?\}/g) || [];
      const services = [];

      for (const block of blocks) {
        const hostMatch = block.match(/host_name=(.+)/);
        if (!hostMatch || hostMatch[1].trim() !== env.nagiosHostName) continue;

        const descMatch = block.match(/service_description=(.+)/);
        const stateMatch = block.match(/current_state=(\d+)/);
        const outputMatch = block.match(/plugin_output=(.+)/);
        const checkMatch = block.match(/last_check=(\d+)/);

        services.push({
          name: descMatch ? descMatch[1].trim() : 'Unknown Service',
          state: stateMatch
            ? STATUS_DAT_STATE_MAP[Number(stateMatch[1])] || 'UNKNOWN'
            : 'UNKNOWN',
          pluginOutput: outputMatch ? outputMatch[1].trim() : '',
          lastCheck: checkMatch ? toIsoTimestamp(checkMatch[1].trim()) : null,
        });
      }

      if (services.length > 0) {
        return { found: true, services };
      }
    } catch {
      // Try next candidate
    }
  }

  return { found: false, services: null };
}

/**
 * Returns real Nagios Core connection status and host/service states.
 * Never returns fake success values; reports Not Connected, Auth Required,
 * or Authentication Failed when unavailable or unauthenticated.
 */
export async function getNagiosStatus() {
  const cgi = await queryNagiosCgi();

  if (cgi.services && cgi.services.length > 0) {
    const normalized = normalizeServices(cgi.services);
    const healthy =
      normalized.serviceState === 'OK' &&
      normalized.apacheServiceState === 'OK';

    recordActivity({
      tool: 'Nagios',
      category: 'monitoring',
      event: `Nagios Core (${env.nagiosHostName}): Website ${normalized.serviceState}, Apache ${normalized.apacheServiceState}`,
      status: healthy ? 'healthy' : 'critical',
      signature: `nagios-cgi-${normalized.serviceState}-${normalized.apacheServiceState}`,
    });

    return {
      connected: true,
      reachable: true,
      authRequired: false,
      authFailed: false,
      source: 'cgi-json',
      nagiosStatus: 'Running',
      nagiosDashboardUrl: env.nagiosDashboardUrl,
      hostName: env.nagiosHostName,
      ...normalized,
      message: 'Live Nagios Core service status retrieved via statusjson.cgi.',
      timestamp: new Date().toISOString(),
    };
  }

  const dat = await queryNagiosStatusDat();
  if (dat.found && dat.services && dat.services.length > 0) {
    const normalized = normalizeServices(dat.services);
    const healthy =
      normalized.serviceState === 'OK' &&
      normalized.apacheServiceState === 'OK';

    recordActivity({
      tool: 'Nagios',
      category: 'monitoring',
      event: `Nagios Core (${env.nagiosHostName}): Website ${normalized.serviceState}, Apache ${normalized.apacheServiceState}`,
      status: healthy ? 'healthy' : 'critical',
      signature: `nagios-dat-${normalized.serviceState}-${normalized.apacheServiceState}`,
    });

    return {
      connected: true,
      reachable: cgi.reachable,
      authRequired: cgi.authRequired,
      authFailed: cgi.authFailed,
      source: 'status.dat',
      nagiosStatus: 'Running',
      nagiosDashboardUrl: env.nagiosDashboardUrl,
      hostName: env.nagiosHostName,
      ...normalized,
      message: 'Nagios Core status retrieved from status.dat.',
      timestamp: new Date().toISOString(),
    };
  }

  if (cgi.reachable && (cgi.authRequired || cgi.authFailed)) {
    const nagiosStatus = cgi.authFailed
      ? 'Authentication Failed'
      : 'Auth Required';

    recordActivity({
      tool: 'Nagios',
      category: 'monitoring',
      event: `Nagios Core (${env.nagiosUrl}): ${nagiosStatus}`,
      status: 'critical',
      signature: `nagios-auth-${nagiosStatus}`,
    });

    return {
      connected: false,
      reachable: true,
      authRequired: cgi.authRequired,
      authFailed: cgi.authFailed,
      source: null,
      nagiosStatus,
      nagiosDashboardUrl: env.nagiosDashboardUrl,
      hostName: env.nagiosHostName,
      serviceState: 'Unknown',
      apacheServiceState: 'Unknown',
      responseTimeMs: null,
      lastCheck: null,
      serviceSummary: {
        websiteAvailability: null,
        apacheServerStatus: null,
        httpResponseTime: null,
      },
      services: [],
      message: cgi.errorMessage,
      timestamp: new Date().toISOString(),
    };
  }

  return {
    connected: false,
    reachable: cgi.reachable,
    authRequired: false,
    authFailed: false,
    source: null,
    nagiosStatus: 'Not Connected',
    nagiosDashboardUrl: env.nagiosDashboardUrl,
    hostName: env.nagiosHostName,
    serviceState: 'Unknown',
    apacheServiceState: 'Unknown',
    responseTimeMs: null,
    lastCheck: null,
    serviceSummary: {
      websiteAvailability: null,
      apacheServerStatus: null,
      httpResponseTime: null,
    },
    services: [],
    message:
      cgi.errorMessage ||
      'Nagios Core is not reachable on port 8082. Ensure nagios4 and apache2 are running in WSL2 Ubuntu.',
    timestamp: new Date().toISOString(),
  };
}
