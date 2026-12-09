import { z } from 'zod';
import { objectId } from './common.js';
import { CATEGORIES, CONDITIONS, LISTING_TYPES } from '../models/Listing.js';

const cents = z.number().int('Use whole cents').min(0).max(100_000_000);

export const createListingSchema = z.object({ type: z.enum(LISTING_TYPES) });

export const updateListingSchema = z.strictObject({
  type: z.enum(LISTING_TYPES).optional(),
  title: z.string().trim().max(100).optional(),
  description: z.string().trim().max(2000).optional(),
  category: z.enum(CATEGORIES).optional(),
  condition: z.enum(CONDITIONS).optional(),
  priceCents: cents.optional(),
  pricePerDayCents: cents.optional(),
  rentPerMonthCents: cents.optional(),
  depositCents: cents.nullable().optional(),
  availableFrom: z.coerce.date().optional(),
  availableTo: z.coerce.date().optional(),
  room: z
    .strictObject({
      furnished: z.boolean().optional(),
      wifi: z.boolean().optional(),
      nearBus: z.boolean().optional(),
      details: z.string().trim().max(200).optional(),
    })
    .optional(),
  pickupSpotId: objectId.optional(),
});

export const publishListingsSchema = z.object({
  ids: z.array(objectId).min(1).max(20),
});
