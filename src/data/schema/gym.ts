import { z } from 'zod';

export const createGymInputSchema = z.object({
  name: z.string().trim().min(1),
  city: z.string().trim().min(1),
});

export type CreateGymInput = z.infer<typeof createGymInputSchema>;
