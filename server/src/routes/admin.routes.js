import { Router } from 'express';
import { listPending, showCardImage, approve, reject } from '../controllers/esncard.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { rejectSchema } from '../schemas/admin.schemas.js';

const router = Router();

router.use(requireAuth, requireAdmin);
router.get('/verifications', listPending);
router.get('/verifications/:userId/esncard', showCardImage);
router.post('/verifications/:userId/approve', approve);
router.post('/verifications/:userId/reject', validate(rejectSchema), reject);

export default router;
