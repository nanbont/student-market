import { z } from 'zod';
import { email } from './common.js';

export const sendCodeSchema = z.object({ universityEmail: email });

export const confirmCodeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'The code has 6 digits'),
});
