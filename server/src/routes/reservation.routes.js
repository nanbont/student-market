import { Router } from 'express';
import {
  mine,
  show,
  confirm,
  cancel,
  confirmPickupByBuyer,
  confirmPickupBySeller,
  sellerNoShow,
  buyerNoShow,
} from '../controllers/reservation.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  cancelReservationSchema,
  confirmPickupSchema,
  sellerCodeSchema,
} from '../schemas/reservation.schemas.js';

const router = Router();

router.use(requireAuth);
router.get('/', mine);
router.get('/:id', show);
router.post('/:id/cancel', validate(cancelReservationSchema), cancel);
router.post('/:id/confirm', confirm);
router.post('/:id/pickup', validate(confirmPickupSchema), confirmPickupByBuyer);
router.post('/:id/pickup/code', validate(sellerCodeSchema), confirmPickupBySeller);
router.post('/:id/seller-no-show', sellerNoShow);
router.post('/:id/buyer-no-show', buyerNoShow);

export default router;
