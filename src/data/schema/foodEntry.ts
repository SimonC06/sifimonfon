import { z } from 'zod';
import { MEALS } from '@/lib/meals';

export const createFoodEntryInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  name: z.string().trim().min(1),
  proteinGrams: z.number().nonnegative(),
  meal: z.enum(MEALS),
  quantity: z.number().int().min(1).default(1),
  foodTypeId: z.string().uuid().nullable().default(null),
});

export type CreateFoodEntryInput = z.infer<typeof createFoodEntryInputSchema>;
