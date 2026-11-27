import { getInfrastructureStatus } from '../services/infrastructureService.js';
import { sendValidatedResponse } from '../middleware/validateResponse.js';

export async function getInfrastructure(req, res, next) {
  try {
    const data = await getInfrastructureStatus();
    return sendValidatedResponse(res, data, [
      'terraformStatus',
      'dockerNetworkName',
      'apacheContainerName',
      'containerStatus',
      'websitePort',
    ]);
  } catch (err) {
    return next(err);
  }
}
