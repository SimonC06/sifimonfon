-- Une ligne par utilisateur, créée automatiquement à l'inscription. Stocke
-- uniquement le ratio protéines/kg — l'objectif journalier se calcule
-- ensuite côté app à partir de ce ratio et du dernier poids saisi.
create table public.profiles (
  id uuid primary key references auth.users (id),
  protein_per_kg numeric not null default 1.8 check (protein_per_kg > 0),
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- Pas de policy insert : la ligne est créée par le trigger (security
-- definer), jamais directement par le client.
grant select, update on table public.profiles to authenticated;
