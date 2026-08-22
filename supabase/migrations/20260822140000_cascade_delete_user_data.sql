-- Les FK vers auth.users créées sans `on delete cascade` bloquent la
-- suppression d'un utilisateur (Postgres refuse tant qu'une ligne y
-- référence encore) — corrige ça sur toutes les tables concernées.

alter table public.profiles
  drop constraint profiles_id_fkey,
  add constraint profiles_id_fkey foreign key (id) references auth.users (id) on delete cascade;

alter table public.session_types
  drop constraint session_types_user_id_fkey,
  add constraint session_types_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;

alter table public.workout_sessions
  drop constraint workout_sessions_user_id_fkey,
  add constraint workout_sessions_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;

alter table public.food_entries
  drop constraint food_entries_user_id_fkey,
  add constraint food_entries_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;

alter table public.weight_entries
  drop constraint weight_entries_user_id_fkey,
  add constraint weight_entries_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;
