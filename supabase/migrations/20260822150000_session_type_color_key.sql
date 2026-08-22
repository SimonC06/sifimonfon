-- Le design system fixe une palette de 8 couleurs nommées (voir src/theme.ts,
-- sessionColors) au lieu d'un hex libre — on stocke la clé, pas la valeur,
-- pour pouvoir ajuster la palette plus tard sans migration de données.
alter table public.session_types drop column color_hex;
alter table public.session_types add column color_key text not null default 'orange'
  check (color_key in ('orange', 'blue', 'green', 'magenta', 'cyan', 'yellow', 'red', 'violet'));
alter table public.session_types alter column color_key drop default;
