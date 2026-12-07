import { Router } from 'express';
import { sendCode, confirmCode } from '../controllers/verification.controller.js';
import { uploadEsnCard } from '../controllers/esncard.controller.js';
import { singleImage } from '../middleware/upload.js';
import { ESNCARD_FOLDER } from '../services/esncard.service.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { codeLimiter } from '../middleware/rateLimit.js';
import { sendCodeSchema, confirmCodeSchema } from '../schemas/verification.schemas.js';

const router = Router();

router.use(requireAuth);
router.post('/email', codeLimiter, validate(sendCodeSchema), sendCode);
router.post('/email/confirm', codeLimiter, validate(confirmCodeSchema), confirmCode);
router.post('/esncard', singleImage(ESNCARD_FOLDER, 'photo'), uploadEsnCard);

export default router;
