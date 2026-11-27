const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

async function fetchApi(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.error?.message || `API request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export function fetchHealthStatus() {
  return fetchApi('/health');
}

export function fetchInfrastructureStatus() {
  return fetchApi('/infrastructure/status');
}

export function fetchDeploymentStatus() {
  return fetchApi('/deployment/status');
}

export function fetchMonitoringStatus() {
  return fetchApi('/monitoring/status');
}

export function fetchNagiosStatus() {
  return fetchApi('/nagios/status');
}

export function fetchActivityLogs() {
  return fetchApi('/activity');
}
