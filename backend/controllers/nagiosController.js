import { getNagiosStatus } from '../services/nagiosService.js';
import { sendValidatedResponse } from '../middleware/validateResponse.js';

export async function getNagios(req, res, next) {
  try {
    const data = await getNagiosStatus();
    return sendValidatedResponse(res, data, [
      'connected',
      'nagiosStatus',
      'nagiosDashboardUrl',
      'serviceState',
      'apacheServiceState',
      'timestamp',
    ]);
  } catch (err) {
    return next(err);
  }
}
