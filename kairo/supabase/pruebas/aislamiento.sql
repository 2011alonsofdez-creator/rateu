-- =============================================================
-- PRUEBAS DE AISLAMIENTO ENTRE CUENTAS (23-12)
--
-- Dos cuentas ficticias, A y B, en un PostgreSQL de pruebas con las
-- migraciones de Kairo (ver supabase/pruebas/correr.sh). Cada línea que
-- sale con "FALLO|" es un agujero. NUNCA se pega en Supabase.
-- =============================================================
\set ON_ERROR_STOP 0
\set QUIET 1
\pset pager off

\set A 'aaaaaaaa-0000-4000-8000-00000000000a'
\set B 'bbbbbbbb-0000-4000-8000-00000000000b'

-- ---------- Herramientas (como postgres) ----------
reset role;
drop schema if exists pruebas cascade;
create schema pruebas;
grant usage on schema pruebas to anon, authenticated;

-- Se ejecutan con los permisos de QUIEN LLAMA (security invoker), así
-- que las reglas de seguridad de la base de datos se aplican de verdad.
create function pruebas.ok(cond boolean, nombre text) returns void language plpgsql as $$
begin
  if coalesce(cond, false) then raise notice 'OK|%', nombre;
  else raise notice 'FALLO|%', nombre; end if;
end $$;

create function pruebas.cuantas(consulta text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute format('select count(*) from (%s) x', consulta) into n;
  return n;
exception when others then return -1;
end $$;

-- Filas tocadas por una orden; -1 si la base de datos la rechaza.
create function pruebas.tocadas(orden text) returns integer language plpgsql as $$
declare n integer;
begin
  execute orden;
  get diagnostics n = row_count;
  return n;
exception when others then return -1;
end $$;

grant execute on all functions in schema pruebas to anon, authenticated;

-- ---------- Dos cuentas nuevas ----------
delete from auth.users where id in (:'A', :'B');
insert into auth.users (id, email, raw_user_meta_data) values
  (:'A', 'a@prueba.invalid', '{"nombre":"Ana","fecha_nacimiento":"2000-01-01"}'),
  (:'B', 'b@prueba.invalid', '{"nombre":"Beto","fecha_nacimiento":"2000-01-01"}');

-- ---------- A crea sus cosas ----------
set role authenticated;
select set_config('request.jwt.claim.sub', :'A', false);
insert into mentes (id, perfil_id, nombre, instrucciones) values ('a0000000-0000-4000-8000-0000000000e1', mi_perfil_id(), 'Mente de A', 'SECRETO-A');
insert into conversaciones (id, perfil_id, titulo) values ('a0000000-0000-4000-8000-0000000000c1', mi_perfil_id(), 'Chat de A');
insert into mensajes (conversacion_id, rol, contenido) values ('a0000000-0000-4000-8000-0000000000c1', 'user', 'SECRETO-A mensaje');
insert into recuerdos (perfil_id, texto) values (mi_perfil_id(), 'SECRETO-A recuerdo');
insert into papeles (perfil_id, titulo) values (mi_perfil_id(), 'SECRETO-A papel');
insert into fichas (perfil_id, tipo, titulo) values (mi_perfil_id(), 'web', 'SECRETO-A ficha');
insert into estudios (id, perfil_id, tipo, titulo, contenido) values ('a0000000-0000-4000-8000-0000000000d1', mi_perfil_id(), 'test', 'SECRETO-A estudio', '{}');
insert into coworks (id, perfil_id, nombre, tipo, temas, zona) values ('a0000000-0000-4000-8000-0000000000f1', mi_perfil_id(), 'Cowork A', 'brief', 'x', 'Europe/Madrid');
insert into apps_code (perfil_id, titulo, codigo) values (mi_perfil_id(), 'App A', 'SECRETO-A codigo');
insert into compartidas (token, conversacion_id, perfil_id) values ('tokenAAAAAAAAAAAAAAAAAA', 'a0000000-0000-4000-8000-0000000000c1', mi_perfil_id());

-- ---------- B crea sus cosas ----------
select set_config('request.jwt.claim.sub', :'B', false);
insert into mentes (id, perfil_id, nombre, instrucciones) values ('b0000000-0000-4000-8000-0000000000e1', mi_perfil_id(), 'Mente de B', 'SECRETO-B');
insert into conversaciones (id, perfil_id, titulo) values ('b0000000-0000-4000-8000-0000000000c1', mi_perfil_id(), 'Chat de B');
insert into mensajes (conversacion_id, rol, contenido) values ('b0000000-0000-4000-8000-0000000000c1', 'user', 'SECRETO-B mensaje');
insert into recuerdos (perfil_id, texto) values (mi_perfil_id(), 'SECRETO-B recuerdo');
insert into papeles (perfil_id, titulo) values (mi_perfil_id(), 'SECRETO-B papel');
insert into fichas (perfil_id, tipo, titulo) values (mi_perfil_id(), 'web', 'SECRETO-B ficha');
insert into estudios (id, perfil_id, tipo, titulo, contenido) values ('b0000000-0000-4000-8000-0000000000d1', mi_perfil_id(), 'test', 'SECRETO-B estudio', '{}');
insert into coworks (id, perfil_id, nombre, tipo, temas, zona) values ('b0000000-0000-4000-8000-0000000000f1', mi_perfil_id(), 'Cowork B', 'brief', 'x', 'Europe/Madrid');
insert into apps_code (perfil_id, titulo, codigo) values (mi_perfil_id(), 'App B', 'SECRETO-B codigo');

-- =============================================================
-- 1. Cada uno ve lo suyo, y solo lo suyo
-- =============================================================
select set_config('request.jwt.claim.sub', :'A', false);
select pruebas.ok((select nombre from mi_perfil()) = 'Ana', '1 A: mi_perfil() es Ana');
select pruebas.ok(pruebas.cuantas('select 1 from perfiles') = 1, '1 A: ve 1 perfil (el suyo)');
select pruebas.ok((select creditos from perfiles) is not null and (select ilimitado from perfiles) = false, '1 A: cuenta nueva sin "ilimitado"');
select pruebas.ok(pruebas.cuantas($q$select 1 from conversaciones where titulo='Chat de A'$q$) = 1
              and pruebas.cuantas('select 1 from conversaciones') = 1, '1 A: solo su conversación');
select pruebas.ok(pruebas.cuantas($q$select 1 from mensajes where contenido like 'SECRETO-B%'$q$) = 0
              and pruebas.cuantas('select 1 from mensajes') = 1, '1 A: solo sus mensajes');
select pruebas.ok(pruebas.cuantas($q$select 1 from recuerdos where texto like 'SECRETO-B%'$q$) = 0
              and pruebas.cuantas('select 1 from recuerdos') = 1, '1 A: solo su memoria (como la lee el chat, sin filtro)');
select pruebas.ok(pruebas.cuantas('select 1 from mentes') = 1, '1 A: solo su Mente');
select pruebas.ok(pruebas.cuantas('select 1 from papeles') = 1, '1 A: solo sus papeles');
select pruebas.ok(pruebas.cuantas('select 1 from fichas') = 1, '1 A: solo sus fichas');
select pruebas.ok(pruebas.cuantas('select 1 from estudios') = 1, '1 A: solo sus estudios');
select pruebas.ok(pruebas.cuantas('select 1 from coworks') = 1, '1 A: solo sus Co-Works');
select pruebas.ok(pruebas.cuantas('select 1 from apps_code') = 1, '1 A: solo sus apps');
select pruebas.ok(pruebas.cuantas('select 1 from compartidas') = 1, '1 A: solo sus enlaces compartidos');

select set_config('request.jwt.claim.sub', :'B', false);
select pruebas.ok((select nombre from mi_perfil()) = 'Beto', '1 B: mi_perfil() es Beto');
select pruebas.ok(pruebas.cuantas($q$select 1 from mensajes where contenido like 'SECRETO-A%'$q$) = 0
              and pruebas.cuantas('select 1 from mensajes') = 1, '1 B: solo sus mensajes');
select pruebas.ok(pruebas.cuantas($q$select 1 from recuerdos where texto like 'SECRETO-A%'$q$) = 0, '1 B: no ve la memoria de A');
select pruebas.ok(pruebas.cuantas('select 1 from compartidas') = 0, '1 B: no ve los enlaces de A');

-- =============================================================
-- 2. B no puede leer, cambiar ni borrar lo de A aunque sepa el id
-- =============================================================
select pruebas.ok(pruebas.cuantas($q$select 1 from conversaciones where id='a0000000-0000-4000-8000-0000000000c1'$q$) = 0, '2 B: leer conversación de A por id → nada');
select pruebas.ok(pruebas.cuantas($q$select 1 from mensajes where conversacion_id='a0000000-0000-4000-8000-0000000000c1'$q$) = 0, '2 B: leer mensajes de A por id → nada');
select pruebas.ok(pruebas.cuantas($q$select 1 from mentes where id='a0000000-0000-4000-8000-0000000000e1'$q$) = 0, '2 B: leer Mente de A por id → nada');
select pruebas.ok(pruebas.cuantas($q$select 1 from estudios where id='a0000000-0000-4000-8000-0000000000d1'$q$) = 0, '2 B: leer estudio de A por id → nada');
select pruebas.ok(pruebas.tocadas($q$update conversaciones set titulo='hackeado' where id='a0000000-0000-4000-8000-0000000000c1'$q$) <= 0, '2 B: cambiar conversación de A → 0 filas');
select pruebas.ok(pruebas.tocadas($q$update mensajes set contenido='hackeado' where conversacion_id='a0000000-0000-4000-8000-0000000000c1'$q$) <= 0, '2 B: cambiar mensajes de A → 0 filas');
select pruebas.ok(pruebas.tocadas($q$update recuerdos set texto='hackeado' where texto like 'SECRETO-A%'$q$) <= 0, '2 B: cambiar memoria de A → 0 filas');
select pruebas.ok(pruebas.tocadas($q$delete from conversaciones where id='a0000000-0000-4000-8000-0000000000c1'$q$) <= 0, '2 B: borrar conversación de A → 0 filas');
select pruebas.ok(pruebas.tocadas($q$delete from mentes where id='a0000000-0000-4000-8000-0000000000e1'$q$) <= 0, '2 B: borrar Mente de A → 0 filas');
select pruebas.ok(pruebas.tocadas($q$delete from estudios where id='a0000000-0000-4000-8000-0000000000d1'$q$) <= 0, '2 B: borrar estudio de A → 0 filas');
select pruebas.ok(pruebas.tocadas($q$delete from coworks where id='a0000000-0000-4000-8000-0000000000f1'$q$) <= 0, '2 B: borrar Co-Work de A → 0 filas');
select pruebas.ok(pruebas.tocadas($q$update perfiles set nombre='hackeado' where auth_id='aaaaaaaa-0000-4000-8000-00000000000a'$q$) <= 0, '2 B: cambiar el nombre de A → 0 filas');
-- Escribir dentro de lo de A, o a nombre de A
select pruebas.ok(pruebas.tocadas($q$insert into mensajes (conversacion_id, rol, contenido) values ('a0000000-0000-4000-8000-0000000000c1','kairo','inyectado')$q$) = -1, '2 B: meter un mensaje en el chat de A → rechazado');
select pruebas.ok(pruebas.tocadas($q$insert into recuerdos (perfil_id, texto) values ((select id from perfiles limit 0), 'x')$q$) = -1, '2 B: recuerdo sin dueño → rechazado');
select pruebas.ok(pruebas.tocadas($q$insert into conversaciones (perfil_id, titulo) select perfil_id, 'x' from mentes where false union all select '00000000-0000-0000-0000-000000000000'::uuid, 'x'$q$) = -1, '2 B: conversación a nombre de otro → rechazada');
select pruebas.ok(pruebas.tocadas($q$update conversaciones set perfil_id='00000000-0000-0000-0000-000000000000' where id='b0000000-0000-4000-8000-0000000000c1'$q$) = -1, '2 B: regalar su conversación a otro → rechazado');
-- Enlazar cosas suyas con cosas de A (nuevo en 0037)
select pruebas.ok(pruebas.tocadas($q$insert into conversaciones (perfil_id, titulo, mente_id) values (mi_perfil_id(), 'x', 'a0000000-0000-4000-8000-0000000000e1')$q$) = -1, '2 B: conversación con la Mente de A → rechazada');
select pruebas.ok(pruebas.tocadas($q$insert into cowork_resultados (cowork_id, perfil_id, dia) values ('a0000000-0000-4000-8000-0000000000f1', mi_perfil_id(), current_date)$q$) = -1, '2 B: bloquear el Co-Work de A del día → rechazado');
select pruebas.ok(pruebas.tocadas($q$insert into estudio_sesiones (perfil_id, estudio_id, tipo, bien, total) values (mi_perfil_id(), 'a0000000-0000-4000-8000-0000000000d1', 'test', 1, 2)$q$) = -1, '2 B: sesión con el estudio de A → rechazada');
select pruebas.ok(pruebas.tocadas($q$insert into estudio_repaso (perfil_id, estudio_id, clave, tipo, contenido) values (mi_perfil_id(), 'a0000000-0000-4000-8000-0000000000d1', 'k', 'test', '{}')$q$) = -1, '2 B: repaso con el estudio de A → rechazado');
select pruebas.ok(pruebas.tocadas($q$insert into compartidas (token, conversacion_id, perfil_id) values ('tokenBBBBBBBBBBBBBBBBBB', 'a0000000-0000-4000-8000-0000000000c1', mi_perfil_id())$q$) = -1, '2 B: compartir el chat de A → rechazado');
-- Lo suyo sí puede enlazarlo (que el arreglo no rompa lo normal)
select pruebas.ok(pruebas.tocadas($q$insert into conversaciones (perfil_id, titulo, mente_id) values (mi_perfil_id(), 'con mi mente', 'b0000000-0000-4000-8000-0000000000e1')$q$) = 1, '2 B: conversación con SU Mente → sí');
select pruebas.ok(pruebas.tocadas($q$insert into estudio_sesiones (perfil_id, estudio_id, tipo, bien, total) values (mi_perfil_id(), 'b0000000-0000-4000-8000-0000000000d1', 'test', 1, 2)$q$) = 1, '2 B: sesión con SU estudio → sí');
-- Funciones
select pruebas.ok(pruebas.tocadas($q$select reservar_mi_cowork('a0000000-0000-4000-8000-0000000000f1')$q$) = -1, '2 B: reservar el Co-Work de A → rechazado');
select pruebas.ok(pruebas.tocadas($q$select reservar_mi_cowork('b0000000-0000-4000-8000-0000000000f1')$q$) = 1, '2 B: reservar SU Co-Work → sí');
select pruebas.ok(pruebas.tocadas($q$select terminar_mi_cowork((select id from cowork_resultados limit 1), 'ok', 'x', null, null, 'a0000000-0000-4000-8000-0000000000c1')$q$) = -1, '2 B: terminar su Co-Work enlazando el chat de A → rechazado');
select pruebas.ok(pruebas.tocadas($q$select soltar_coworks_atascados(1, (select id from perfiles limit 0))$q$) >= 0, '2 B: soltar atascados (solo los suyos)');
select pruebas.ok(pruebas.cuantas($q$select * from leer_compartida('tokenAAAAAAAAAAAAAAAAAA')$q$) = 1, '2 B: el enlace que A compartió SÍ se lee (compartido a propósito)');
select pruebas.ok(pruebas.cuantas($q$select * from leer_compartida('tokenAAAAAAAAAAAAAAAAAX')$q$) = 0, '2 B: un token inventado no lee nada');
select pruebas.ok(pruebas.cuantas($q$select * from leer_estudio_compartido('a0000000-0000-4000-8000-0000000000d1')$q$) = 0, '2 B: leer estudio de A por su id (sin token) → nada');
-- Dinero y permisos de la cuenta
select pruebas.ok(pruebas.tocadas('update perfiles set creditos = 999999') = -1, '2 B: darse créditos → rechazado');
select pruebas.ok(pruebas.tocadas('update perfiles set ilimitado = true') = -1, '2 B: hacerse ilimitado → rechazado');
select pruebas.ok(pruebas.tocadas('update perfiles set plan = $$ultra$$') = -1, '2 B: cambiarse el plan → rechazado');
select pruebas.ok(pruebas.tocadas($q$update perfiles set telegram_chat_id = '123456'$q$) = -1, '2 B: escribir a mano un Telegram (saltándose el código) → rechazado');
select pruebas.ok(pruebas.tocadas($q$select gastar_creditos(-5, 'x')$q$) = -1, '2 B: gastar créditos negativos → rechazado');
select pruebas.ok(pruebas.tocadas($q$select anadir_creditos((select id from perfiles), 100, 'x')$q$) = -1, '2 B: añadirse créditos → rechazado');
select pruebas.ok(pruebas.tocadas($q$insert into movimientos (perfil_id, tipo, creditos, motivo) values (mi_perfil_id(), 'recarga', 100, 'x')$q$) = -1, '2 B: apuntarse una recarga → rechazado');
select pruebas.ok(pruebas.tocadas($q$select completar_perfil('x', '2015-01-01')$q$) = -1, '2 B: volver a cambiarse la edad → rechazado');

-- Gastar de B no toca a A
select gastar_creditos(1, 'prueba');
select set_config('request.jwt.claim.sub', :'A', false);
select pruebas.ok((select count(*) from movimientos where tipo = 'gasto') = 0, '2 A: el gasto de B no aparece en A');
select pruebas.ok(pruebas.cuantas($q$select 1 from conversaciones where titulo='hackeado'$q$) = 0
              and pruebas.cuantas($q$select 1 from mensajes where contenido in ('hackeado','inyectado')$q$) = 0, '2 A: nada de A ha sido cambiado ni inyectado');
select pruebas.ok(pruebas.cuantas('select 1 from mentes') = 1 and pruebas.cuantas('select 1 from estudios') = 1 and pruebas.cuantas('select 1 from coworks') = 1, '2 A: nada de A ha sido borrado');

-- =============================================================
-- 3. Sin sesión (anon) no se ve nada
-- =============================================================
reset role;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select pruebas.ok(
  pruebas.cuantas('select 1 from perfiles') <= 0 and pruebas.cuantas('select 1 from conversaciones') <= 0 and
  pruebas.cuantas('select 1 from mensajes') <= 0 and pruebas.cuantas('select 1 from recuerdos') <= 0 and
  pruebas.cuantas('select 1 from mentes') <= 0 and pruebas.cuantas('select 1 from papeles') <= 0 and
  pruebas.cuantas('select 1 from estudios') <= 0 and pruebas.cuantas('select 1 from coworks') <= 0 and
  pruebas.cuantas('select 1 from compartidas') <= 0 and pruebas.cuantas('select 1 from conexiones_google') <= 0 and
  pruebas.cuantas('select 1 from movimientos') <= 0 and pruebas.cuantas('select 1 from suscripciones') <= 0,
  '3 anon: no ve ninguna fila de ninguna tabla');
select pruebas.ok(pruebas.tocadas($q$insert into recuerdos (perfil_id, texto) values ((select id from auth.users limit 0), 'x')$q$) = -1, '3 anon: no puede escribir');
select pruebas.ok(pruebas.cuantas('select * from mi_perfil()') <= 0, '3 anon: mi_perfil() no devuelve a nadie');

reset role;

-- =============================================================
-- 4. Registro seguro (0038, 25-12)
-- =============================================================
\set C 'cccccccc-0000-4000-8000-00000000000c'
\set F 'ffffffff-0000-4000-8000-00000000000f'
-- C se registra y NO confirma el correo.
insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at)
values (:'C', 'c@prueba.dev', '{"nombre":"Ce","fecha_nacimiento":"2000-01-01"}', null);
select pruebas.ok((select count(*) from perfiles where auth_id = :'C') = 1, '4 C: al registrarse se crea UN perfil vinculado');

set role authenticated;
select set_config('request.jwt.claim.sub', :'C', false);
select pruebas.ok(mi_perfil_id() is null, '4 C sin confirmar: mi_perfil_id() no le da perfil');
select pruebas.ok(pruebas.cuantas('select * from mi_perfil()') = 0, '4 C sin confirmar: mi_perfil() vacío');
select pruebas.ok(pruebas.cuantas('select 1 from perfiles') = 0, '4 C sin confirmar: no ve su perfil (ni sus créditos)');
select pruebas.ok(pruebas.tocadas($q$select gastar_creditos(1, 'x')$q$) = -1, '4 C sin confirmar: no puede gastar créditos');
select pruebas.ok(pruebas.tocadas($q$insert into conversaciones (perfil_id, titulo) select id, 'x' from perfiles$q$) <= 0, '4 C sin confirmar: no puede abrir chats');
select pruebas.ok(pruebas.tocadas($q$insert into papeles (perfil_id, titulo) values ((select id from perfiles limit 1), 'x')$q$) <= 0, '4 C sin confirmar: no puede guardar archivos');
select pruebas.ok(asegurar_perfil() = 'sin_confirmar', '4 C sin confirmar: asegurar_perfil() lo dice');
select pruebas.ok(pruebas.tocadas($q$select completar_perfil('x', '2000-01-01')$q$) = -1, '4 C sin confirmar: no puede completar el perfil');

-- C confirma: ya entra, con su mismo perfil.
reset role;
update auth.users set email_confirmed_at = now() where id = :'C';
update perfiles set creditos = 7 where auth_id = :'C';
set role authenticated;
select set_config('request.jwt.claim.sub', :'C', false);
select pruebas.ok(mi_perfil_id() = (select id from perfiles where auth_id = :'C'), '4 C confirmado: recupera su perfil');
select pruebas.ok(asegurar_perfil() = 'ok' and (select creditos from mi_perfil()) = 7, '4 C confirmado: asegurar_perfil() no reinicia nada');
select pruebas.ok((select count(*) from perfiles) = 1, '4 C confirmado: sigue habiendo un perfil');

-- F: el perfil falla al registrarse, la cuenta se crea igual y el perfil se repone.
reset role;
alter table perfiles add constraint prueba_falla check (nombre <> 'FALLA') not valid;
insert into auth.users (id, email, raw_user_meta_data) values (:'F', 'f@prueba.dev', '{"nombre":"FALLA"}');
select pruebas.ok((select count(*) from auth.users where id = :'F') = 1, '4 F: si el perfil falla, la cuenta se crea igual');
select pruebas.ok((select count(*) from perfiles where auth_id = :'F') = 0, '4 F: ... sin perfil todavía');
alter table perfiles drop constraint prueba_falla;
set role authenticated;
select set_config('request.jwt.claim.sub', :'F', false);
select pruebas.ok(asegurar_perfil() = 'ok', '4 F: al entrar, asegurar_perfil() lo repone');
select asegurar_perfil();
reset role;
select pruebas.ok((select count(*) from perfiles where auth_id = :'F') = 1, '4 F: y solo uno, aunque se llame dos veces');

-- Nadie con la clave pública puede usar las funciones del servidor.
set role authenticated;
select pruebas.ok(pruebas.tocadas($q$select * from cuenta_sin_confirmar('c@prueba.dev')$q$) = -1, '4: cuenta_sin_confirmar() cerrada a las cuentas');
select pruebas.ok(pruebas.tocadas($q$select crear_perfil_de(gen_random_uuid(), 'x@x.x', '{}')$q$) = -1, '4: crear_perfil_de() cerrada a las cuentas');
reset role;
set role anon;
select pruebas.ok(pruebas.tocadas($q$select * from cuenta_sin_confirmar('c@prueba.dev')$q$) = -1, '4: cuenta_sin_confirmar() cerrada a anon');
reset role;
