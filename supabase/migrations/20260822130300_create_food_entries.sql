create table public.food_entries (
  id uuid primary key,
  user_id uuid not null references auth.users (id) default auth.uid(),
  date date not null,
  name text not null,
  protein_grams numeric not null check (protein_grams >= 0),
  created_at timestamptz not null default now()
);

create index food_entries_user_date_idx on public.food_entries (user_id, date);

alter table public.food_entries enable row level security;

create policy "food_entries_select_own"
  on public.food_entries for select
  using (auth.uid() = user_id);

create policy "food_entries_insert_own"
  on public.food_entries for insert
  with check (auth.uid() = user_id);

create policy "food_entries_delete_own"
  on public.food_entries for delete
  using (auth.uid() = user_id);

grant select, insert, delete on table public.food_entries to authenticated;
