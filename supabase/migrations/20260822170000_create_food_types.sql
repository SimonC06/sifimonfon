-- Aliments habituels réutilisables (ex: "Blanc de poulet 150g" -> 35g de
-- protéines), pour remplir rapidement le formulaire de l'onglet Nutrition
-- au lieu de retaper nom + grammes à chaque fois.
create table public.food_types (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null,
  protein_grams numeric not null check (protein_grams >= 0),
  created_at timestamptz not null default now()
);

alter table public.food_types enable row level security;

create policy "food_types_select_own"
  on public.food_types for select
  using (auth.uid() = user_id);

create policy "food_types_insert_own"
  on public.food_types for insert
  with check (auth.uid() = user_id);

create policy "food_types_delete_own"
  on public.food_types for delete
  using (auth.uid() = user_id);

grant select, insert, delete on table public.food_types to authenticated;
