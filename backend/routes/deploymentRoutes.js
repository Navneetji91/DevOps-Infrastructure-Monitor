import { Router } from 'express';
import { getDeployment } from '../controllers/deploymentController.js';

const router = Router();

router.get('/status', getDeployment);

export default router;
