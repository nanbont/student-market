import { Router } from 'express';
import {
  create,
  update,
  uploadPhotos,
  deletePhoto,
  publish,
  mine,
  show,
  remove,
} from '../controllers/listing.controller.js';
import { create as createBooking } from '../controllers/booking.controller.js';
import { create as createReservation } from '../controllers/reservation.controller.js';
import { requireAuth, requireVerified } from '../middleware/auth.js';
import { validate, validateQuery } from '../middleware/validate.js';
import { search } from '../controllers/search.controller.js';
import { searchListingsSchema } from '../schemas/search.schemas.js';
import { multipleImages } from '../middleware/upload.js';
import { LISTING_PHOTO_FOLDER, MAX_PHOTOS } from '../models/Listing.js';
import {
  createListingSchema,
  updateListingSchema,
  publishListingsSchema,
} from '../schemas/listing.schemas.js';
import { createBookingSchema } from '../schemas/booking.schemas.js';
import { createReservationSchema } from '../schemas/reservation.schemas.js';

const router = Router();

router.use(requireAuth);
router.get('/', validateQuery(searchListingsSchema), search);
router.get('/mine', mine);
router.get('/:id', show);

router.use(requireVerified);
router.post('/', validate(createListingSchema), create);
router.post('/publish', validate(publishListingsSchema), publish);
router.patch('/:id', validate(updateListingSchema), update);
router.delete('/:id', remove);
router.post(
  '/:id/photos',
  multipleImages(LISTING_PHOTO_FOLDER, 'photos', MAX_PHOTOS),
  uploadPhotos,
);
router.delete('/:id/photos/:photoId', deletePhoto);
router.post('/:id/bookings', validate(createBookingSchema), createBooking);
router.post('/:id/reservations', validate(createReservationSchema), createReservation);

export default router;
