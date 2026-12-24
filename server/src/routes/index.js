import express, { Router } from 'express';
import healthRoutes from './health.routes.js';
import universityRoutes from './university.routes.js';
import authRoutes from './auth.routes.js';
import verificationRoutes from './verification.routes.js';
import adminRoutes from './admin.routes.js';
import userRoutes from './user.routes.js';
import listingRoutes from './listing.routes.js';
import savedSearchRoutes from './savedSearch.routes.js';
import bookingRoutes from './booking.routes.js';
import reservationRoutes from './reservation.routes.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadFolder } from '../middleware/upload.js';
import { LISTING_PHOTO_FOLDER } from '../models/Listing.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/universities', universityRoutes);
router.use('/auth', authRoutes);
router.use('/verification', verificationRoutes);
router.use('/admin', adminRoutes);
router.use('/users', userRoutes);
router.use('/listings', listingRoutes);
router.use('/saved-searches', savedSearchRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reservations', reservationRoutes);
router.use(
  `/uploads/${LISTING_PHOTO_FOLDER}`,
  requireAuth,
  express.static(uploadFolder(LISTING_PHOTO_FOLDER), { fallthrough: false }),
);

export default router;
