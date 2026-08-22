-- Une séance a désormais forcément une salle. On repasse la FK en RESTRICT
-- (au lieu de SET NULL) pour empêcher de supprimer une salle encore utilisée
-- plutôt que de casser l'invariant en mettant gym_id à null silencieusement.
alter table public.workout_sessions
  drop constraint workout_sessions_gym_id_fkey,
  alter column gym_id set not null,
  add constraint workout_sessions_gym_id_fkey foreign key (gym_id) references public.gyms (id) on delete restrict;
