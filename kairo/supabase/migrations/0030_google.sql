-- =============================================================
-- Kairo · 0030 · Conectar tu cuenta de Google (Calendar; Gmail después)
--
-- Guarda el permiso que das en Google para que Kairo pueda mirar tu
-- agenda. El permiso (refresh token) se guarda CIFRADO con una clave
-- que solo tiene el servidor: aunque alguien viera la tabla, no le
-- serviría de nada. Desconectar borra la fila y avisa a Google.
--
-- CÓMO SE USA: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede ejecutar varias veces sin romper nada.
-- =============================================================

create table if not exists public.conexiones_google (
  perfil_id      uuid primary key references public.perfiles (id) on delete cascade,
  email          text not null default '',
  token_cifrado  text not null,
  permisos       text not null default '',
  creada_el      timestamptz not null default now()
);

alter table public.conexiones_google enable row level security;

drop policy if exists conexiones_google_mias on public.conexiones_google;
create policy conexiones_google_mias on public.conexiones_google
  for all to authenticated
  using (perfil_id = (select public.mi_perfil_id()))
  with check (perfil_id = (select public.mi_perfil_id()));

revoke all on table public.conexiones_google from anon, authenticated;
grant select, insert, update, delete on table public.conexiones_google to authenticated;
