import { Router } from 'express';
import { updateMyProfile, showProfile } from '../controllers/user.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../schemas/user.schemas.js';

const router = Router();

router.use(requireAuth);
router.patch('/me/profile', validate(updateProfileSchema), updateMyProfile);
router.get('/:id', showProfile);

export default router;
