-- =============================================================
-- Kairo · 0033 · Rachas y progreso en Estudio (19-12)
--
-- Cada vez que acabas un test o un mazo de tarjetas se apunta aquí
-- cuántas sabías. Con eso Estudio enseña tu racha de días seguidos,
-- los días de esta semana y tu porcentaje de aciertos. Solo lo ves tú.
--
-- CÓMO SE USA: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede ejecutar varias veces sin romper nada.
-- =============================================================

create table if not exists public.estudio_sesiones (
  id         uuid primary key default gen_random_uuid(),
  perfil_id  uuid not null references public.perfiles (id) on delete cascade,
  estudio_id uuid references public.estudios (id) on delete set null,
  tipo       text not null check (tipo in ('test', 'tarjetas')),
  bien       int  not null check (bien >= 0 and bien <= 200),
  total      int  not null check (total > 0 and total <= 200 and bien <= total),
  hecha_el   timestamptz not null default now()
);

create index if not exists estudio_sesiones_perfil_fecha on public.estudio_sesiones (perfil_id, hecha_el desc);

alter table public.estudio_sesiones enable row level security;

drop policy if exists estudio_sesiones_mias on public.estudio_sesiones;
create policy estudio_sesiones_mias on public.estudio_sesiones
  for all to authenticated
  using (perfil_id = (select public.mi_perfil_id()))
  with check (perfil_id = (select public.mi_perfil_id()));

revoke all on table public.estudio_sesiones from anon, authenticated;
grant select, insert on table public.estudio_sesiones to authenticated;
