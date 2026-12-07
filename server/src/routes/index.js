import { Router } from 'express';
import healthRoutes from './health.routes.js';
import universityRoutes from './university.routes.js';
import authRoutes from './auth.routes.js';
import verificationRoutes from './verification.routes.js';
import adminRoutes from './admin.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/universities', universityRoutes);
router.use('/auth', authRoutes);
router.use('/verification', verificationRoutes);
router.use('/admin', adminRoutes);
router.use('/users', userRoutes);

export default router;
