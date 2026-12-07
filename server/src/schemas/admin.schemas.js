import { z } from 'zod';

export const rejectSchema = z.object({
  reason: z.string().trim().min(3, 'Give a short reason').max(300),
});
