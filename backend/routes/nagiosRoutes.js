import { Router } from 'express';
import { getNagios } from '../controllers/nagiosController.js';

const router = Router();

router.get('/status', getNagios);

export default router;
