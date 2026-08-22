import { supabase } from '@/data/client';
import { workoutSessionDto, type WorkoutSession } from '@/data/dto/workoutSessionDto';
import { createWorkoutSessionInputSchema, type CreateWorkoutSessionInput } from '@/data/schema/workoutSession';
import { toAppError, ValidationError } from '@/lib/errors';
import { generateId } from '@/lib/uuid';

export async function listWorkoutSessionsInRange(start: string, end: string): Promise<WorkoutSession[]> {
  const { data, error } = await supabase
    .from('workout_sessions')
    .select('*')
    .gte('date', start)
    .lte('date', end)
    .order('date');

  if (error) throw toAppError(error);
  return data.map(workoutSessionDto);
}

/** Journal complet, du plus récent au plus ancien. */
export async function listAllWorkoutSessions(): Promise<WorkoutSession[]> {
  const { data, error } = await supabase.from('workout_sessions').select('*').order('date', { ascending: false });

  if (error) throw toAppError(error);
  return data.map(workoutSessionDto);
}

/** Date (YYYY-MM-DD) de la toute première séance jamais enregistrée, ou null si aucune. */
export async function getFirstWorkoutSessionDate(): Promise<string | null> {
  const { data, error } = await supabase
    .from('workout_sessions')
    .select('date')
    .order('date', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw toAppError(error);
  return data?.date ?? null;
}

export async function createWorkoutSession(input: CreateWorkoutSessionInput): Promise<WorkoutSession> {
  const parsed = createWorkoutSessionInputSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(undefined, { cause: parsed.error });

  const { data, error } = await supabase
    .from('workout_sessions')
    .insert({
      id: generateId(),
      date: parsed.data.date,
      session_type_id: parsed.data.sessionTypeId,
      gym_id: parsed.data.gymId,
      duration_minutes: parsed.data.durationMinutes,
      notes: parsed.data.notes,
    })
    .select()
    .single();

  if (error) throw toAppError(error);
  return workoutSessionDto(data);
}

export async function deleteWorkoutSession(id: string): Promise<void> {
  const { error } = await supabase.from('workout_sessions').delete().eq('id', id);
  if (error) throw toAppError(error);
}
