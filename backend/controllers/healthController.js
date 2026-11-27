import { getHealthStatus } from '../services/healthService.js';
import { sendValidatedResponse } from '../middleware/validateResponse.js';

export function getHealth(req, res, next) {
  try {
    const data = getHealthStatus();
    return sendValidatedResponse(res, data, [
      'status',
      'serverRunning',
      'timestamp',
    ]);
  } catch (err) {
    return next(err);
  }
}
