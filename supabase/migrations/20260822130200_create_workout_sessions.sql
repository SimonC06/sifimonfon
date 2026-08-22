create table public.workout_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users (id) default auth.uid(),
  date date not null,
  session_type_id uuid references public.session_types (id) on delete set null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index workout_sessions_user_date_idx on public.workout_sessions (user_id, date);

alter table public.workout_sessions enable row level security;

create policy "workout_sessions_select_own"
  on public.workout_sessions for select
  using (auth.uid() = user_id);

create policy "workout_sessions_insert_own"
  on public.workout_sessions for insert
  with check (auth.uid() = user_id);

create policy "workout_sessions_update_own"
  on public.workout_sessions for update
  using (auth.uid() = user_id);

create policy "workout_sessions_delete_own"
  on public.workout_sessions for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on table public.workout_sessions to authenticated;
