import { z } from 'zod';

export const setWeightInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weightKg: z.number().positive(),
});

export type SetWeightInput = z.infer<typeof setWeightInputSchema>;
