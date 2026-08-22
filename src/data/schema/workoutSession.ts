import { z } from 'zod';

export const createWorkoutSessionInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sessionTypeId: z.string().uuid().nullable(),
  gymId: z.string().uuid().nullable(),
  notes: z.string().trim().default(''),
});

export type CreateWorkoutSessionInput = z.infer<typeof createWorkoutSessionInputSchema>;
