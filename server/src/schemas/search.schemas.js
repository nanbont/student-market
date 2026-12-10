import { z } from 'zod';
import { CATEGORIES, LISTING_TYPES } from '../models/Listing.js';

export const SORT_OPTIONS = ['newest', 'distance', 'price'];

export const searchFilters = {
  q: z.string().trim().max(100).optional(),
  type: z.enum(LISTING_TYPES).optional(),
  category: z.enum(CATEGORIES).optional(),
  maxPriceCents: z.coerce.number().int().min(0).optional(),
  maxDistanceKm: z.coerce.number().positive().max(100).optional(),
};

export const searchListingsSchema = z.object({
  ...searchFilters,
  sort: z.enum(SORT_OPTIONS).default('newest'),
  page: z.coerce.number().int().min(1).max(50).default(1),
});

export const savedSearchSchema = z
  .object(searchFilters)
  .refine(
    (filters) => Object.values(filters).some((value) => value !== undefined && value !== ''),
    {
      message: 'Add a search word or a filter first',
    },
  );
