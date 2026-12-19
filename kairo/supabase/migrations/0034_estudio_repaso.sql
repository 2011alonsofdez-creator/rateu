-- =============================================================
-- Kairo · 0034 · Repaso inteligente en Estudio (19-12)
--
-- Cada pregunta y cada tarjeta que contestas se apunta aquí con su
-- "cuándo toca repasarla" (algoritmo SM-2, el de Anki). Estudio te
-- enseña cada día las que tocan: las que fallas, mañana; las que sabes,
-- cada vez más espaciadas. Solo lo ves tú.
--
-- CÓMO SE USA: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede ejecutar varias veces sin romper nada.
-- =============================================================

create table if not exists public.estudio_repaso (
  id            uuid primary key default gen_random_uuid(),
  perfil_id     uuid not null references public.perfiles (id) on delete cascade,
  estudio_id    uuid references public.estudios (id) on delete set null,
  clave         text not null check (char_length(clave) <= 320),
  tipo          text not null check (tipo in ('test', 'tarjetas')),
  contenido     jsonb not null,
  facilidad     real not null default 2.5,
  repeticiones  int  not null default 0,
  intervalo     int  not null default 0,
  ultima_nota   int  not null default 0,
  fallos        int  not null default 0,
  toca_el       date not null default current_date,
  visto_el      timestamptz not null default now(),
  unique (perfil_id, clave)
);

create index if not exists estudio_repaso_toca on public.estudio_repaso (perfil_id, toca_el);

alter table public.estudio_repaso enable row level security;

drop policy if exists estudio_repaso_mio on public.estudio_repaso;
create policy estudio_repaso_mio on public.estudio_repaso
  for all to authenticated
  using (perfil_id = (select public.mi_perfil_id()))
  with check (perfil_id = (select public.mi_perfil_id()));

revoke all on table public.estudio_repaso from anon, authenticated;
grant select, insert, update, delete on table public.estudio_repaso to authenticated;
