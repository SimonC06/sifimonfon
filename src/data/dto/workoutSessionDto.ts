export const DURATION_OPTIONS_MINUTES = [30, 60, 90, 120] as const;
export type DurationMinutes = (typeof DURATION_OPTIONS_MINUTES)[number];

export function durationLabel(minutes: number): string {
  if (minutes === 30) return "30'";
  if (minutes % 60 === 0) return `${minutes / 60}h`;
  return `${Math.floor(minutes / 60)}h${minutes % 60}`;
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  sessionTypeId: string | null;
  gymId: string;
  durationMinutes: number;
  notes: string;
}

interface WorkoutSessionRow {
  id: string;
  date: string;
  session_type_id: string | null;
  gym_id: string;
  duration_minutes: number;
  notes: string;
}

export function workoutSessionDto(row: WorkoutSessionRow): WorkoutSession {
  return {
    id: row.id,
    date: row.date,
    sessionTypeId: row.session_type_id,
    gymId: row.gym_id,
    durationMinutes: row.duration_minutes,
    notes: row.notes,
  };
}
