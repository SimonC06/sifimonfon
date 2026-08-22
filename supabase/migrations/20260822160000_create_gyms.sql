create table public.gyms (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null,
  city text not null,
  created_at timestamptz not null default now()
);

alter table public.gyms enable row level security;

create policy "gyms_select_own"
  on public.gyms for select
  using (auth.uid() = user_id);

create policy "gyms_insert_own"
  on public.gyms for insert
  with check (auth.uid() = user_id);

create policy "gyms_delete_own"
  on public.gyms for delete
  using (auth.uid() = user_id);

grant select, insert, delete on table public.gyms to authenticated;

alter table public.workout_sessions
  add column gym_id uuid references public.gyms (id) on delete set null;
