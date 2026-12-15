-- =============================================================
-- Kairo · 0029 · Compartir conversaciones (15-12)
--
-- Un enlace de SOLO LECTURA a un chat, para pasárselo a quien quieras.
--
--   · Se comparte la conversación TAL COMO ESTÁ al pulsar "Compartir":
--     lo que escribas después no aparece en el enlace (columna `hasta`).
--   · Quien abre el enlace solo ve el título y los mensajes. Ni tu
--     nombre, ni tu correo, ni tus archivos, ni nada más de tu cuenta.
--   · Se puede dejar de compartir cuando quieras: el enlace deja de ir.
--   · La página pública NO usa la clave de administrador: lee con la
--     función leer_compartida(), que solo devuelve los mensajes de ese
--     enlace y nada más.
--
-- CÓMO SE USA: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede ejecutar varias veces sin romper nada.
-- =============================================================

create table if not exists public.compartidas (
  token           text primary key check (char_length(token) between 16 and 64),
  conversacion_id uuid not null references public.conversaciones (id) on delete cascade,
  perfil_id       uuid not null references public.perfiles (id) on delete cascade,
  hasta           timestamptz not null default now(),
  creada_el       timestamptz not null default now()
);

create index if not exists compartidas_conversacion on public.compartidas (conversacion_id);

alter table public.compartidas enable row level security;

-- Solo ves, creas y borras los enlaces de TUS conversaciones.
drop policy if exists compartidas_mias on public.compartidas;
create policy compartidas_mias on public.compartidas
  for all to authenticated
  using (perfil_id = (select public.mi_perfil_id()))
  with check (
    perfil_id = (select public.mi_perfil_id())
    and conversacion_id in (
      select id from public.conversaciones where perfil_id = (select public.mi_perfil_id())
    )
  );

revoke all on table public.compartidas from anon, authenticated;
grant select, insert, delete on table public.compartidas to authenticated;
-- Volver a compartir actualiza el enlace hasta "ahora" sin cambiarlo.
grant update (hasta) on table public.compartidas to authenticated;

-- Lo único que ve quien abre el enlace: el título y los mensajes hasta
-- el momento de compartir. Como mucho 400.
create or replace function public.leer_compartida(p_token text)
returns table (titulo text, rol text, contenido text, creado_el timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select c.titulo, m.rol, m.contenido, m.creado_el
    from public.compartidas s
    join public.conversaciones c on c.id = s.conversacion_id
    join public.mensajes m on m.conversacion_id = s.conversacion_id and m.creado_el <= s.hasta
   where s.token = p_token
   order by m.creado_el asc
   limit 400;
$$;

revoke all on function public.leer_compartida(text) from public, anon, authenticated;
grant execute on function public.leer_compartida(text) to anon, authenticated;
