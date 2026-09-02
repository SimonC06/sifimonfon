-- Suppression de la catégorie "Encas" (extra) : trop proche de "Goûter" pour
-- être utile au quotidien. Les lignes existantes qui y étaient rattachées
-- (essentiellement le backfill historique d'avant l'ajout des catégories)
-- sont réparties selon l'heure de saisie, comme le fait déjà l'app pour
-- présélectionner un repas.
update public.food_entries
set meal = case
  when extract(hour from created_at) < 11 then 'breakfast'
  when extract(hour from created_at) < 15 then 'lunch'
  when extract(hour from created_at) < 18 then 'snack'
  else 'dinner'
end
where meal = 'extra';

alter table public.food_entries
  drop constraint food_entries_meal_check;

alter table public.food_entries
  alter column meal set default 'snack';

alter table public.food_entries
  add constraint food_entries_meal_check
  check (meal in ('breakfast', 'lunch', 'snack', 'dinner'));
