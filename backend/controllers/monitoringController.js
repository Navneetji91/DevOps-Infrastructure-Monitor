import { getMonitoringStatus } from '../services/monitoringService.js';
import { sendValidatedResponse } from '../middleware/validateResponse.js';

export async function getMonitoring(req, res, next) {
  try {
    const data = await getMonitoringStatus();
    return sendValidatedResponse(res, data, [
      'available',
      'httpStatusCode',
      'responseTimeMs',
      'lastChecked',
      'status',
      'nagiosStatus',
      'serviceState',
      'apacheServiceState',
    ]);
  } catch (err) {
    return next(err);
  }
}
