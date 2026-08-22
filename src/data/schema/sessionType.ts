import { z } from 'zod';

export const createSessionTypeInputSchema = z.object({
  name: z.string().trim().min(1),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export type CreateSessionTypeInput = z.infer<typeof createSessionTypeInputSchema>;
