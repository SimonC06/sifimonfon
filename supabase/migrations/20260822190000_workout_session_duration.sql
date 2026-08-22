alter table public.workout_sessions
  add column duration_minutes integer not null default 60
  check (duration_minutes in (30, 60, 90, 120));

alter table public.workout_sessions alter column duration_minutes drop default;
