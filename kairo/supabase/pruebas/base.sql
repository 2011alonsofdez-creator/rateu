-- =============================================================
-- IMITACIÓN MÍNIMA DE SUPABASE, SOLO PARA LAS PRUEBAS (23-12).
-- Lo justo para aplicar las migraciones en un PostgreSQL vacío y
-- probar los permisos con cuentas ficticias. NUNCA se pega en Supabase.
-- =============================================================
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;
grant usage on schema public to anon, authenticated, service_role;
-- Supabase da por defecto todos los permisos a anon/authenticated en public
-- (por eso existe la migración 0027): aquí se imita igual.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
create schema auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text,
  raw_user_meta_data jsonb default '{}'::jsonb,
  -- Las cuentas de prueba nacen confirmadas (como si hubieran abierto el
  -- enlace). La 0038 cierra el paso a las que no lo están.
  email_confirmed_at timestamptz default now(),
  phone_confirmed_at timestamptz,
  confirmation_sent_at timestamptz,
  created_at timestamptz default now()
);
create function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.role() returns text language sql stable
  as $$ select current_setting('role', true) $$;
create function auth.jwt() returns jsonb language sql stable
  as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;
