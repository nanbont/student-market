import { Router } from 'express';
import { listSaved, createSaved, removeSaved } from '../controllers/search.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { savedSearchSchema } from '../schemas/search.schemas.js';

const router = Router();

router.use(requireAuth);
router.get('/', listSaved);
router.post('/', validate(savedSearchSchema), createSaved);
router.delete('/:id', removeSaved);

export default router;
