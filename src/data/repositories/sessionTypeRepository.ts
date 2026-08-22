import { supabase } from '@/data/client';
import { sessionTypeDto, type SessionType } from '@/data/dto/sessionTypeDto';
import { createSessionTypeInputSchema, type CreateSessionTypeInput } from '@/data/schema/sessionType';
import { toAppError, ValidationError } from '@/lib/errors';
import { generateId } from '@/lib/uuid';

export async function listSessionTypes(): Promise<SessionType[]> {
  const { data, error } = await supabase.from('session_types').select('*').order('name');

  if (error) throw toAppError(error);
  return data.map(sessionTypeDto);
}

export async function createSessionType(input: CreateSessionTypeInput): Promise<SessionType> {
  const parsed = createSessionTypeInputSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(undefined, { cause: parsed.error });

  const { data, error } = await supabase
    .from('session_types')
    .insert({ id: generateId(), name: parsed.data.name, color_hex: parsed.data.colorHex })
    .select()
    .single();

  if (error) throw toAppError(error);
  return sessionTypeDto(data);
}

export async function deleteSessionType(id: string): Promise<void> {
  const { error } = await supabase.from('session_types').delete().eq('id', id);
  if (error) throw toAppError(error);
}
