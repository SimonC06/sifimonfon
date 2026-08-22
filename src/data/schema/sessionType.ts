import { z } from 'zod';

import { sessionColors } from '@/theme';

const SESSION_COLOR_KEYS = Object.keys(sessionColors) as [string, ...string[]];

export const createSessionTypeInputSchema = z.object({
  name: z.string().trim().min(1),
  colorKey: z.enum(SESSION_COLOR_KEYS),
});

export type CreateSessionTypeInput = z.infer<typeof createSessionTypeInputSchema>;
