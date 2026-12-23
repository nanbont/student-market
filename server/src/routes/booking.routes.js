import { Router } from 'express';
import { mine, show, accept, decline, pay, moveOut } from '../controllers/booking.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { declineBookingSchema, moveOutSchema } from '../schemas/booking.schemas.js';

const router = Router();

router.use(requireAuth);
router.get('/', mine);
router.get('/:id', show);
router.post('/:id/accept', accept);
router.post('/:id/decline', validate(declineBookingSchema), decline);
router.post('/:id/pay', pay);
router.post('/:id/move-out', validate(moveOutSchema), moveOut);

export default router;
