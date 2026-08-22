import { supabase } from '@/data/client';
import { gymDto, type Gym } from '@/data/dto/gymDto';
import { createGymInputSchema, type CreateGymInput } from '@/data/schema/gym';
import { toAppError, ValidationError } from '@/lib/errors';
import { generateId } from '@/lib/uuid';

export async function listGyms(): Promise<Gym[]> {
  const { data, error } = await supabase.from('gyms').select('*').order('name');

  if (error) throw toAppError(error);
  return data.map(gymDto);
}

export async function createGym(input: CreateGymInput): Promise<Gym> {
  const parsed = createGymInputSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(undefined, { cause: parsed.error });

  const { data, error } = await supabase
    .from('gyms')
    .insert({ id: generateId(), name: parsed.data.name, city: parsed.data.city })
    .select()
    .single();

  if (error) throw toAppError(error);
  return gymDto(data);
}

export async function deleteGym(id: string): Promise<void> {
  const { error } = await supabase.from('gyms').delete().eq('id', id);
  if (error) throw toAppError(error);
}
