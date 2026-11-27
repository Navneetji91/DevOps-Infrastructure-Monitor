import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import infrastructureRoutes from './infrastructureRoutes.js';
import deploymentRoutes from './deploymentRoutes.js';
import monitoringRoutes from './monitoringRoutes.js';
import nagiosRoutes from './nagiosRoutes.js';
import activityRoutes from './activityRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/infrastructure', infrastructureRoutes);
router.use('/deployment', deploymentRoutes);
router.use('/monitoring', monitoringRoutes);
router.use('/nagios', nagiosRoutes);
router.use('/activity', activityRoutes);

export default router;
