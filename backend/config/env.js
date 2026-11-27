import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..');

dotenv.config({ path: path.resolve(backendRoot, '.env') });

const parseOrigins = (value) => {
  const raw =
    value ||
    'http://localhost:5173,http://127.0.0.1:5173,http://localhost:8081';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const resolveBackendPath = (rawPath, fallbackRelative) => {
  const target = rawPath || fallbackRelative;
  return path.isAbsolute(target)
    ? target
    : path.resolve(backendRoot, target);
};

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),

  monitorTargetUrl: process.env.MONITOR_TARGET_URL || 'http://localhost:8081',
  monitorTimeoutMs: Number(process.env.MONITOR_TIMEOUT_MS) || 4000,

  terraformStatePath: resolveBackendPath(
    process.env.TERRAFORM_STATE_PATH,
    '../infrastructure/terraform/terraform.tfstate'
  ),
  dockerNetworkName: process.env.DOCKER_NETWORK_NAME || 'netscope-network',
  apacheContainerName: process.env.APACHE_CONTAINER_NAME || 'netscope-webserver',
  websitePort: String(process.env.WEBSITE_PORT || '8081'),

  deploymentStatusPath: resolveBackendPath(
    process.env.DEPLOYMENT_STATUS_PATH,
    '../infrastructure/ansible/deployment-status.json'
  ),
  ansiblePlaybookName: process.env.ANSIBLE_PLAYBOOK_NAME || 'deploy.yml',
  deploymentTargetDir:
    process.env.DEPLOYMENT_TARGET_DIR || '/usr/local/apache2/htdocs/',

  nagiosUrl: (process.env.NAGIOS_URL || 'http://localhost:8082').replace(/\/+$/, ''),
  nagiosDashboardUrl:
    process.env.NAGIOS_DASHBOARD_URL || 'http://localhost:8082',
  nagiosHostName: process.env.NAGIOS_HOST_NAME || 'netscope-webserver',
  nagiosUsername: process.env.NAGIOS_USERNAME || '',
  nagiosPassword: process.env.NAGIOS_PASSWORD || '',
  nagiosStatusDatPath: process.env.NAGIOS_STATUS_DAT_PATH || '',
};

export default env;
