import fs from 'fs/promises';
import { env } from '../config/env.js';
import { recordActivity } from './activityService.js';

/**
 * Reads real Ansible deployment status recorded by deploy.yml.
 * Never fabricates deployment success if Ansible has not been executed yet.
 */
export async function getDeploymentStatus() {
  try {
    const raw = await fs.readFile(env.deploymentStatusPath, 'utf-8');
    const parsed = JSON.parse(raw);

    const executionResult = parsed.executionResult || 'Not Connected';
    const playbookStatus = parsed.playbookStatus || executionResult;
    const deploymentTimestamp = parsed.deploymentTimestamp || 'Not Connected';
    const targetDirectory = parsed.targetDirectory || env.deploymentTargetDir;
    const websiteUrl =
      parsed.websiteUrl || `http://localhost:${env.websitePort}`;
    const isSuccess = executionResult === 'Success';

    recordActivity({
      tool: 'Ansible',
      category: 'deployment',
      event: `Playbook ${parsed.playbookName || env.ansiblePlaybookName}: ${executionResult} (${websiteUrl})`,
      status: isSuccess ? 'healthy' : 'critical',
      signature: `ansible-${executionResult}-${deploymentTimestamp}`,
    });

    return {
      connected: true,
      playbookName: parsed.playbookName || env.ansiblePlaybookName,
      playbookStatus,
      deploymentTimestamp,
      targetDirectory,
      websiteDirectory: parsed.websiteDirectory || null,
      websiteUrl,
      httpStatusCode: parsed.httpStatusCode ?? null,
      executionResult,
      message:
        parsed.message ||
        `Ansible deployment recorded as ${executionResult}.`,
      timestamp: new Date().toISOString(),
    };
  } catch {
    return {
      connected: false,
      playbookName: env.ansiblePlaybookName,
      playbookStatus: 'Not Connected',
      deploymentTimestamp: 'Not Connected',
      targetDirectory: env.deploymentTargetDir,
      websiteUrl: `http://localhost:${env.websitePort}`,
      httpStatusCode: null,
      executionResult: 'Not Connected',
      message:
        'Ansible deployment has not been run yet (deployment-status.json not found).',
      timestamp: new Date().toISOString(),
    };
  }
}
