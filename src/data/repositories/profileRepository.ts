import { supabase } from '@/data/client';
import { profileDto, type Profile } from '@/data/dto/profileDto';
import { toAppError } from '@/lib/errors';

export async function getMyProfile(): Promise<Profile> {
  const { data, error } = await supabase.from('profiles').select('protein_per_kg').single();

  if (error) throw toAppError(error);
  return profileDto(data);
}

export async function setProteinPerKg(proteinPerKg: number): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) throw new Error('Pas de session active');

  const { error } = await supabase.from('profiles').update({ protein_per_kg: proteinPerKg }).eq('id', userId);

  if (error) throw toAppError(error);
}
