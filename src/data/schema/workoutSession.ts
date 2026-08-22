import { z } from 'zod';

import { DURATION_OPTIONS_MINUTES } from '@/data/dto/workoutSessionDto';

export const createWorkoutSessionInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sessionTypeId: z.string().uuid().nullable(),
  gymId: z.string().uuid(),
  durationMinutes: z.number().refine((m) => (DURATION_OPTIONS_MINUTES as readonly number[]).includes(m)),
  notes: z.string().trim().default(''),
});

export type CreateWorkoutSessionInput = z.infer<typeof createWorkoutSessionInputSchema>;
