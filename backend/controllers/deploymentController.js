import { getDeploymentStatus } from '../services/deploymentService.js';
import { sendValidatedResponse } from '../middleware/validateResponse.js';

export async function getDeployment(req, res, next) {
  try {
    const data = await getDeploymentStatus();
    return sendValidatedResponse(res, data, [
      'playbookStatus',
      'deploymentTimestamp',
      'targetDirectory',
      'executionResult',
    ]);
  } catch (err) {
    return next(err);
  }
}
