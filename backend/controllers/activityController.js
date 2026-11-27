import { getRecentActivity } from '../services/activityService.js';
import { sendValidatedResponse } from '../middleware/validateResponse.js';

export function getActivity(req, res, next) {
  try {
    const data = getRecentActivity();
    return sendValidatedResponse(res, data, ['events', 'count', 'timestamp']);
  } catch (err) {
    return next(err);
  }
}
