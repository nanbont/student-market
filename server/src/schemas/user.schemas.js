import { z } from 'zod';
import { objectId } from './common.js';
import { LANGUAGE_CODE } from '../models/User.js';

export const updateProfileSchema = z
  .object({
    campusId: objectId.optional(),
    language: z.string().regex(LANGUAGE_CODE, 'Unknown language code').optional(),
  })
  .refine((data) => data.campusId || data.language, 'Nothing to update');
