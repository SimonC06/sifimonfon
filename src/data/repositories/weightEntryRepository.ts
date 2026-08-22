import { supabase } from '@/data/client';
import { weightEntryDto, type WeightEntry } from '@/data/dto/weightEntryDto';
import { setWeightInputSchema, type SetWeightInput } from '@/data/schema/weightEntry';
import { toAppError, ValidationError } from '@/lib/errors';
import { generateId } from '@/lib/uuid';

export async function listWeightEntries(): Promise<WeightEntry[]> {
  const { data, error } = await supabase.from('weight_entries').select('*').order('date');

  if (error) throw toAppError(error);
  return data.map(weightEntryDto);
}

export async function getLatestWeightEntry(): Promise<WeightEntry | null> {
  const { data, error } = await supabase
    .from('weight_entries')
    .select('*')
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw toAppError(error);
  return data ? weightEntryDto(data) : null;
}

export async function setWeight(input: SetWeightInput): Promise<WeightEntry> {
  const parsed = setWeightInputSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(undefined, { cause: parsed.error });

  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error('Pas de session active');

  const { data, error } = await supabase
    .from('weight_entries')
    .upsert(
      { id: generateId(), user_id: userId, date: parsed.data.date, weight_kg: parsed.data.weightKg },
      { onConflict: 'user_id,date' }
    )
    .select()
    .single();

  if (error) throw toAppError(error);
  return weightEntryDto(data);
}

export async function deleteWeightEntry(id: string): Promise<void> {
  const { error } = await supabase.from('weight_entries').delete().eq('id', id);
  if (error) throw toAppError(error);
}
