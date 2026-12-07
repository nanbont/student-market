import { Router } from 'express';
import { sendCode, confirmCode } from '../controllers/verification.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { codeLimiter } from '../middleware/rateLimit.js';
import { sendCodeSchema, confirmCodeSchema } from '../schemas/verification.schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/email', codeLimiter, validate(sendCodeSchema), sendCode);
router.post('/email/confirm', codeLimiter, validate(confirmCodeSchema), confirmCode);

export default router;
