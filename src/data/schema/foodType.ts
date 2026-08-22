import { z } from 'zod';

export const createFoodTypeInputSchema = z.object({
  name: z.string().trim().min(1),
  proteinGrams: z.number().nonnegative(),
});

export type CreateFoodTypeInput = z.infer<typeof createFoodTypeInputSchema>;
