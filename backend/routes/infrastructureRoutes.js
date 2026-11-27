import { Router } from 'express';
import { getInfrastructure } from '../controllers/infrastructureController.js';

const router = Router();

router.get('/status', getInfrastructure);

export default router;
