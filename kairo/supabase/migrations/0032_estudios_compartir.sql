-- =============================================================
-- Kairo · 0032 · Compartir un test, unas tarjetas o un esquema (17-12)
--
-- Un enlace para pasárselo a tus amigos: lo abren SIN cuenta y hacen el
-- test o repasan las tarjetas. Solo se ve el título y el contenido del
-- estudio: ni tu nombre, ni tu correo, ni nada más de tu cuenta.
-- Se puede dejar de compartir: el enlace deja de funcionar.
--
-- CÓMO SE USA: Supabase → SQL Editor → New query → pegar → Run.
-- Se puede ejecutar varias veces sin romper nada.
-- =============================================================

alter table public.estudios
  add column if not exists token text unique check (token is null or char_length(token) between 16 and 64);

-- Quien lo hizo puede poner y quitar el enlace (solo esa columna).
grant update (token) on table public.estudios to authenticated;

-- La página pública lee con esto, que solo devuelve ese estudio.
create or replace function public.leer_estudio_compartido(p_token text)
returns table (tipo text, titulo text, contenido jsonb, creada_el timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select e.tipo, e.titulo, e.contenido, e.creada_el
    from public.estudios e
   where e.token is not null and e.token = p_token
   limit 1;
$$;

revoke all on function public.leer_estudio_compartido(text) from public, anon, authenticated;
grant execute on function public.leer_estudio_compartido(text) to anon, authenticated;
