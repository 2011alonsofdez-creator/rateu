-- =============================================================
-- Kairo · 0031 · Guardar lo que haces en Estudio (17-12)
--
-- Cada test, tarjetas o esquema que prepara Kairo Estudio se guarda
-- aquí, para volver a él otro día o desde otro aparato (el enlace de
-- los repasos del calendario abre el tuyo). Solo lo ves tú.
--
-- CÓMO SE USA: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede ejecutar varias veces sin romper nada.
-- =============================================================

create table if not exists public.estudios (
  id         uuid primary key default gen_random_uuid(),
  perfil_id  uuid not null references public.perfiles (id) on delete cascade,
  tipo       text not null check (tipo in ('test', 'tarjetas', 'esquema')),
  titulo     text not null default '' check (char_length(titulo) <= 120),
  contenido  jsonb not null,
  creada_el  timestamptz not null default now()
);

create index if not exists estudios_perfil_fecha on public.estudios (perfil_id, creada_el desc);

alter table public.estudios enable row level security;

drop policy if exists estudios_mios on public.estudios;
create policy estudios_mios on public.estudios
  for all to authenticated
  using (perfil_id = (select public.mi_perfil_id()))
  with check (perfil_id = (select public.mi_perfil_id()));

revoke all on table public.estudios from anon, authenticated;
grant select, insert, delete on table public.estudios to authenticated;
