import { Router } from 'express';
import healthRoutes from './health.routes.js';
import universityRoutes from './university.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/universities', universityRoutes);

export default router;
