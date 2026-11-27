/**
 * TEMPORARY MOCK DATA FOR NETSCOPE FRONTEND
 * -----------------------------------------
 * Placeholder values representing a single-project Docker web deployment
 * provisioned by Terraform, deployed by Ansible, and monitored by Nagios Core.
 * Replace these objects with API responses when backend integration is added.
 */

export const OVERVIEW_SUMMARY = [
  {
    id: 'web-server',
    title: 'Web Server Status',
    value: 'Online',
    detail: 'Nginx serving on port 8081',
    status: 'healthy',
  },
  {
    id: 'docker-container',
    title: 'Docker Container Status',
    value: 'Running',
    detail: 'netscope-web (Up 3 hours)',
    status: 'healthy',
  },
  {
    id: 'http-response',
    title: 'HTTP Response Status',
    value: '200 OK',
    detail: 'Response time: 42 ms',
    status: 'healthy',
  },
  {
    id: 'last-deployment',
    title: 'Last Deployment Status',
    value: 'Success',
    detail: 'Ansible playbook · 15 mins ago',
    status: 'healthy',
  },
];

export const RECENT_ACTIVITY = [
  {
    id: 'act-1',
    event: 'Nagios Core HTTP check passed (200 OK · 42 ms)',
    tool: 'Nagios',
    status: 'healthy',
    time: '1 min ago',
  },
  {
    id: 'act-2',
    event: 'Ansible playbook deploy-site.yml completed successfully',
    tool: 'Ansible',
    status: 'healthy',
    time: '15 mins ago',
  },
  {
    id: 'act-3',
    event: 'Docker container netscope-web started on port 8081',
    tool: 'Docker',
    status: 'healthy',
    time: '3 hours ago',
  },
  {
    id: 'act-4',
    event: 'Terraform provisioned Docker container & bridge network',
    tool: 'Terraform',
    status: 'healthy',
    time: '3 hours ago',
  },
];

export const INFRASTRUCTURE_DATA = {
  terraformStatus: 'Applied',
  terraformHealthy: true,
  terraformDetail: 'Configuration synced (1 network, 1 container resource)',
  containerName: 'netscope-web',
  containerStatus: 'Running',
  containerHealthy: true,
  dockerNetworkName: 'netscope-network',
  websitePort: '8081',
};

export const DEPLOYMENT_DATA = {
  playbookName: 'deploy-site.yml',
  executionStatus: 'Completed',
  lastDeploymentTime: '2026-11-25 01:40',
  relativeTime: '15 mins ago',
  targetDirectory: '/var/www/netscope-app',
  outcome: 'Success',
  outcomeHealthy: true,
};

export const MONITORING_DATA = {
  nagiosCoreStatus: 'Running',
  nagiosHealthy: true,
  websiteHttpStatus: '200 OK',
  httpHealthy: true,
  httpResponseTime: '42 ms',
  lastMonitoringCheck: '2026-11-25 01:54 (1 min ago)',
  nagiosDashboardUrl: 'http://localhost:8082/nagios',
};
