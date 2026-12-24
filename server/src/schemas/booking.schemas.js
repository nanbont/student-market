import { z } from 'zod';

export const createBookingSchema = z.object({
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  message: z.string().trim().max(500).optional(),
});

export const declineBookingSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export const moveOutSchema = z.object({
  ok: z.boolean(),
  note: z.string().trim().max(500).optional(),
  depositKeptCents: z.number().int().min(0).optional(),
});
