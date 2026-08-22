export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  sessionTypeId: string | null;
  gymId: string | null;
  notes: string;
}

interface WorkoutSessionRow {
  id: string;
  date: string;
  session_type_id: string | null;
  gym_id: string | null;
  notes: string;
}

export function workoutSessionDto(row: WorkoutSessionRow): WorkoutSession {
  return { id: row.id, date: row.date, sessionTypeId: row.session_type_id, gymId: row.gym_id, notes: row.notes };
}
