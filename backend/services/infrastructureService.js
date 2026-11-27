import fs from 'fs/promises';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { env } from '../config/env.js';
import { recordActivity } from './activityService.js';

const execFileAsync = promisify(execFile);

/**
 * Safely inspects local Terraform state without modifying anything.
 */
async function readTerraformState() {
  try {
    const raw = await fs.readFile(env.terraformStatePath, 'utf-8');
    const state = JSON.parse(raw);
    const resources = Array.isArray(state.resources) ? state.resources : [];

    const containerResource = resources.find(
      (r) => r.type === 'docker_container' && r.instances?.length > 0
    );
    const networkResource = resources.find(
      (r) => r.type === 'docker_network' && r.instances?.length > 0
    );

    const containerAttrs = containerResource?.instances?.[0]?.attributes;
    const networkAttrs = networkResource?.instances?.[0]?.attributes;

    const provisioned = Boolean(containerAttrs || networkAttrs);
    const externalPort = containerAttrs?.ports?.[0]?.external;

    return {
      stateExists: true,
      provisioned,
      containerName: containerAttrs?.name || null,
      networkName: networkAttrs?.name || null,
      websitePort: externalPort ? String(externalPort) : null,
    };
  } catch (err) {
    return {
      stateExists: false,
      provisioned: false,
      containerName: null,
      networkName: null,
      websitePort: null,
    };
  }
}

/**
 * Safely runs read-only `docker inspect` to verify container and network state.
 */
async function inspectDockerRuntime(containerName, networkName) {
  let dockerAvailable = true;
  let containerFound = false;
  let containerRunning = false;
  let containerStateLabel = 'Not Connected';
  let inspectedPort = null;
  let networkVerified = false;

  try {
    const { stdout } = await execFileAsync(
      'docker',
      [
        'inspect',
        '--format',
        '{{.State.Running}}|{{.State.Status}}|{{range $p, $conf := .NetworkSettings.Ports}}{{if $conf}}{{(index $conf 0).HostPort}}{{end}}{{end}}',
        containerName,
      ],
      { timeout: 2500 }
    );

    const [runningRaw, statusRaw, portRaw] = stdout.trim().split('|');
    containerFound = true;
    containerRunning = runningRaw === 'true';
    containerStateLabel = containerRunning
      ? 'Running'
      : statusRaw
      ? `Stopped (${statusRaw})`
      : 'Stopped';
    inspectedPort = portRaw ? portRaw.trim() : null;
  } catch (err) {
    if (err?.code === 'ENOENT') {
      dockerAvailable = false;
    } else if (
      typeof err?.stderr === 'string' &&
      (err.stderr.includes('Cannot connect to the Docker daemon') ||
        err.stderr.includes('error during connect') ||
        err.stderr.includes('pipe/docker_engine'))
    ) {
      dockerAvailable = false;
    }
  }

  if (dockerAvailable) {
    try {
      await execFileAsync(
        'docker',
        ['network', 'inspect', '--format', '{{.Name}}', networkName],
        { timeout: 2500 }
      );
      networkVerified = true;
    } catch {
      networkVerified = false;
    }
  }

  return {
    dockerAvailable,
    containerFound,
    containerRunning,
    containerStateLabel,
    inspectedPort,
    networkVerified,
  };
}

/**
 * Retrieves real Terraform state and Docker runtime verification.
 * Never claims resources are provisioned or running unless verified.
 */
export async function getInfrastructureStatus() {
  const tf = await readTerraformState();
  const targetContainer = tf.containerName || env.apacheContainerName;
  const targetNetwork = tf.networkName || env.dockerNetworkName;
  const docker = await inspectDockerRuntime(targetContainer, targetNetwork);

  const terraformConnected = tf.stateExists;
  const terraformStatus = tf.provisioned
    ? 'Provisioned'
    : tf.stateExists
    ? 'Not Provisioned'
    : 'Not Connected';

  const verified = Boolean(
    docker.dockerAvailable && docker.containerFound && docker.containerRunning
  );

  const containerStatus = !docker.dockerAvailable
    ? 'Not Connected'
    : docker.containerFound
    ? docker.containerStateLabel
    : 'Not Provisioned';

  const apacheContainerName = docker.containerFound
    ? targetContainer
    : tf.provisioned
    ? `${targetContainer} (Unverified)`
    : 'Not Connected';

  const dockerNetworkName = docker.networkVerified
    ? targetNetwork
    : tf.provisioned
    ? `${targetNetwork} (Unverified)`
    : 'Not Connected';

  const websitePort = docker.inspectedPort || tf.websitePort || env.websitePort;

  let message =
    'Terraform state not found and Docker container is not running.';
  if (verified) {
    message = `Verified ${targetContainer} running on ${targetNetwork} (port ${websitePort}).`;
  } else if (tf.provisioned && !docker.dockerAvailable) {
    message =
      'Terraform state exists, but Docker daemon is unreachable to verify container runtime.';
  } else if (tf.provisioned && docker.containerFound && !docker.containerRunning) {
    message = `Container ${targetContainer} exists but is currently ${docker.containerStateLabel}.`;
  } else if (!tf.provisioned && docker.containerFound) {
    message = `Container ${targetContainer} detected in Docker, but Terraform state was not found.`;
  }

  if (verified) {
    recordActivity({
      tool: 'Infrastructure',
      category: 'infrastructure',
      event: `Terraform & Docker verified: ${targetContainer} running on port ${websitePort}`,
      status: 'healthy',
      signature: `infra-verified-${targetContainer}-${websitePort}`,
    });
  } else if (docker.containerFound && !docker.containerRunning) {
    recordActivity({
      tool: 'Infrastructure',
      category: 'infrastructure',
      event: `Docker container ${targetContainer} is ${docker.containerStateLabel}`,
      status: 'critical',
      signature: `infra-stopped-${targetContainer}-${docker.containerStateLabel}`,
    });
  }

  return {
    connected: terraformConnected || docker.dockerAvailable,
    verified,
    terraformStatus,
    dockerNetworkName,
    apacheContainerName,
    containerStatus,
    websitePort,
    message,
    timestamp: new Date().toISOString(),
  };
}
