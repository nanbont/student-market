import { z } from 'zod';

export const createReservationSchema = z.object({
  pickupAt: z.coerce.date(),
});

export const cancelReservationSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export const confirmPickupSchema = z.object({
  code: z.string().trim().length(4).optional(),
});

export const sellerCodeSchema = z.object({
  code: z.string().trim().length(4),
});
