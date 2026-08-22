create table public.session_types (
  id uuid primary key,
  user_id uuid not null references auth.users (id) default auth.uid(),
  name text not null,
  color_hex text not null,
  created_at timestamptz not null default now()
);

alter table public.session_types enable row level security;

create policy "session_types_select_own"
  on public.session_types for select
  using (auth.uid() = user_id);

create policy "session_types_insert_own"
  on public.session_types for insert
  with check (auth.uid() = user_id);

create policy "session_types_update_own"
  on public.session_types for update
  using (auth.uid() = user_id);

create policy "session_types_delete_own"
  on public.session_types for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on table public.session_types to authenticated;
