-- =============================================================
-- Kairo · 0028 · Las reglas de privacidad, más rápidas (6-12)
--
-- Cada regla preguntaba "¿de quién es esta fila?" llamando a
-- mi_perfil_id() UNA VEZ POR FILA. Con pocas filas no se nota; con
-- miles de mensajes, cada chat que se abre hace miles de llamadas.
-- Escrito como (select public.mi_perfil_id()), Postgres lo calcula
-- UNA vez por consulta y lo reutiliza. Es lo que recomienda Supabase.
--
-- Las reglas dicen EXACTAMENTE lo mismo que antes: solo cambia la
-- velocidad. Se puede ejecutar varias veces sin romper nada, y si una
-- tabla todavía no existe, se la salta.
--
-- CÓMO SE USA: Supabase → SQL Editor → New query → pegar → Run.
-- =============================================================

do $$
declare
  r record;
begin
  -- Las que son "todo lo tuyo": mismo filtro para leer y escribir.
  for r in
    select * from (values
      ('conv_todo', 'conversaciones'),
      ('mentes_todo', 'mentes'),
      ('fichas_todo', 'fichas'),
      ('papeles_todo', 'papeles'),
      ('coworks_todo', 'coworks'),
      ('cowork_resultados_mios', 'cowork_resultados'),
      ('recuerdos_mios', 'recuerdos'),
      ('apps_code_todo', 'apps_code')
    ) as t(politica, tabla)
  loop
    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = r.tabla and policyname = r.politica) then
      execute format(
        'alter policy %I on public.%I using (perfil_id = (select public.mi_perfil_id())) with check (perfil_id = (select public.mi_perfil_id()))',
        r.politica, r.tabla
      );
    end if;
  end loop;

  -- Las que son solo de leer.
  for r in
    select * from (values
      ('mov_leer', 'movimientos'),
      ('susc_leer', 'suscripciones')
    ) as t(politica, tabla)
  loop
    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = r.tabla and policyname = r.politica) then
      execute format(
        'alter policy %I on public.%I using (perfil_id = (select public.mi_perfil_id()))',
        r.politica, r.tabla
      );
    end if;
  end loop;

  -- Perfiles: el tuyo, y los de los menores que tengas a cargo.
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'perfiles' and policyname = 'perfiles_leer') then
    alter policy perfiles_leer on public.perfiles
      using (auth_id = (select auth.uid()) or adulto_responsable_id = (select public.mi_perfil_id()));
  end if;
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'perfiles' and policyname = 'perfiles_editar') then
    alter policy perfiles_editar on public.perfiles
      using (auth_id = (select auth.uid()))
      with check (auth_id = (select auth.uid()));
  end if;

  -- Mensajes: los de tus conversaciones.
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'mensajes' and policyname = 'msg_todo') then
    alter policy msg_todo on public.mensajes
      using (conversacion_id in (select id from public.conversaciones where perfil_id = (select public.mi_perfil_id())))
      with check (conversacion_id in (select id from public.conversaciones where perfil_id = (select public.mi_perfil_id())));
  end if;
end $$;
