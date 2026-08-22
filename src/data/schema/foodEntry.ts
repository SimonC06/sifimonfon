import { z } from 'zod';

export const createFoodEntryInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  name: z.string().trim().min(1),
  proteinGrams: z.number().nonnegative(),
});

export type CreateFoodEntryInput = z.infer<typeof createFoodEntryInputSchema>;
