-- Repas (petit-déj / déjeuner / goûter / dîner / encas) + quantité par ligne,
-- pour fusionner les ajouts répétés d'un même aliment favori en une seule
-- ligne (ex: "Blanc de poulet ×3") au lieu d'une ligne par ajout.
alter table public.food_entries
  add column meal text not null default 'extra',
  add column quantity integer not null default 1 check (quantity >= 1),
  add column food_type_id uuid references public.food_types (id) on delete set null;

alter table public.food_entries
  add constraint food_entries_meal_check
  check (meal in ('breakfast', 'lunch', 'snack', 'dinner', 'extra'));

create policy "food_entries_update_own"
  on public.food_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant update on table public.food_entries to authenticated;
