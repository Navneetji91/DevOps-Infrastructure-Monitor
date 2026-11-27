import { Router } from 'express';
import { getMonitoring } from '../controllers/monitoringController.js';

const router = Router();

router.get('/status', getMonitoring);

export default router;
