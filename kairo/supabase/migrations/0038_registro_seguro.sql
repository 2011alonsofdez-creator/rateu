-- =============================================================
-- 0038 · REGISTRO SEGURO: UNA CUENTA, UN PERFIL, Y NADA SIN
--        CONFIRMAR EL CORREO (25-12)
--
-- Tres arreglos, los tres en la base de datos, que es la que manda:
--
-- 1. El perfil ya NO puede tumbar el registro, y si falta se repone.
--    El disparador que crea el perfil corría dentro del mismo alta de
--    Supabase: si fallaba (un dato raro, una columna nueva sin valor
--    por defecto...), la cuenta tampoco se creaba y la persona veía
--    "Database error saving new user". Ahora el disparador nunca rompe
--    el alta, y `asegurar_perfil()` crea el perfil que falte la primera
--    vez que la persona entra. Sin volver a registrarse y sin tocar el
--    perfil si ya existe (no reinicia créditos ni nada).
--
-- 2. Sin correo confirmado no hay chats, ni archivos, ni créditos.
--    Supabase ya no da sesión a quien no ha confirmado (si "Confirm
--    email" está activado en el panel). Esto es la segunda llave por
--    si un día se desactiva: todas las políticas de Kairo pasan por
--    `mi_perfil_id()`, y esa función ahora no devuelve nada si el
--    correo de la cuenta no está confirmado.
--
-- 3. `completar_perfil` (la pantalla de bienvenida de Google) también
--    repone el perfil que falte en vez de fallar con "Sin sesión".
--
-- Las contraseñas no pasan por aquí: las guarda Supabase Auth, cifradas,
-- en su propio esquema. El perfil solo copia nombre, correo y fecha.
--
-- Idempotente: se puede pegar dos veces sin romper nada.
-- =============================================================

-- -------------------------------------------------------------
-- 1. ¿Tiene esta sesión el correo confirmado?
-- -------------------------------------------------------------
create or replace function public.correo_confirmado()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from auth.users u
     where u.id = auth.uid()
       and (u.email_confirmed_at is not null or u.phone_confirmed_at is not null)
  );
$$;

revoke all on function public.correo_confirmado() from public;
-- Las políticas la llaman con el rol de quien consulta, así que la
-- necesitan los dos. Sin sesión devuelve false y punto.
grant execute on function public.correo_confirmado() to anon, authenticated;

-- -------------------------------------------------------------
-- 2. Tu perfil... solo con el correo confirmado
-- -------------------------------------------------------------
create or replace function public.mi_perfil_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.perfiles
   where auth_id = auth.uid()
     and public.correo_confirmado();
$$;

create or replace function public.mi_perfil()
returns setof public.perfiles
language sql
stable
security definer
set search_path = public
as $$
  select * from public.perfiles
   where auth_id = auth.uid()
     and public.correo_confirmado();
$$;

revoke all on function public.mi_perfil() from public, anon;
grant execute on function public.mi_perfil() to authenticated;

-- Leer y editar tu fila de perfiles, también con el correo confirmado.
do $$
begin
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'perfiles' and policyname = 'perfiles_leer') then
    alter policy perfiles_leer on public.perfiles
      using (
        (auth_id = (select auth.uid()) and (select public.correo_confirmado()))
        or adulto_responsable_id = (select public.mi_perfil_id())
      );
  end if;
  if exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'perfiles' and policyname = 'perfiles_editar') then
    alter policy perfiles_editar on public.perfiles
      using (auth_id = (select auth.uid()) and (select public.correo_confirmado()))
      with check (auth_id = (select auth.uid()) and (select public.correo_confirmado()));
  end if;
end $$;

-- -------------------------------------------------------------
-- 3. Crear el perfil de una cuenta (una sola vez)
--    La usan el disparador y asegurar_perfil(). No la llama nadie
--    desde fuera: no tiene permisos para anon ni authenticated.
-- -------------------------------------------------------------
create or replace function public.crear_perfil_de(
  p_auth_id uuid,
  p_email   text,
  p_datos   jsonb
)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_nacimiento date;
  v_anios      integer;
  v_modo       text;
begin
  begin
    v_nacimiento := nullif(p_datos ->> 'fecha_nacimiento', '')::date;
  exception when others then
    v_nacimiento := null;   -- fecha con formato raro: la pedimos luego
  end;

  if v_nacimiento is not null and (v_nacimiento > current_date or v_nacimiento < '1900-01-01'::date) then
    v_nacimiento := null;
  end if;

  if v_nacimiento is not null then
    v_anios := extract(year from age(v_nacimiento))::integer;
    v_modo  := case
                 when v_anios < 13 then 'nino'
                 when v_anios < 18 then 'adolescente'
                 else 'adulto'
               end;
  end if;

  -- `on conflict do nothing`: si ya hay perfil, NO se toca. Ni nombre,
  -- ni créditos, ni plan. Entrar diez veces es lo mismo que entrar una.
  insert into public.perfiles (auth_id, nombre, email, fecha_nacimiento, modo_edad, renueva_el)
  values (
    p_auth_id,
    left(coalesce(nullif(trim(p_datos ->> 'nombre'), ''),
                  split_part(coalesce(p_email, ''), '@', 1)), 80),
    coalesce(p_email, ''),
    v_nacimiento,
    v_modo,
    (current_date + interval '1 day')::date
  )
  on conflict (auth_id) do nothing;
end;
$$;

revoke all on function public.crear_perfil_de(uuid, text, jsonb) from public, anon, authenticated;

-- El disparador: si el perfil falla, la cuenta se crea igual y el
-- perfil se repone al entrar. Antes un fallo aquí deshacía el alta.
create or replace function public.crear_perfil_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    perform public.crear_perfil_de(new.id, new.email, coalesce(new.raw_user_meta_data, '{}'::jsonb));
  exception when others then
    raise warning 'Kairo: el perfil de % no se pudo crear al registrarse (%). Se repone al entrar.', new.id, sqlerrm;
  end;
  return new;
end;
$$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil_al_registrarse();

-- -------------------------------------------------------------
-- 4. asegurar_perfil(): lo llama la app al entrar si no ve tu perfil.
--    'ok'            → hay perfil y el correo está confirmado
--    'sin_confirmar' → hay perfil, pero falta confirmar el correo
--    'sin_sesion'    → no hay cuenta detrás de esta sesión
-- -------------------------------------------------------------
create or replace function public.asegurar_perfil()
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_id         uuid;
  v_email      text;
  v_datos      jsonb;
  v_confirmado boolean;
begin
  select u.id, u.email, coalesce(u.raw_user_meta_data, '{}'::jsonb),
         (u.email_confirmed_at is not null or u.phone_confirmed_at is not null)
    into v_id, v_email, v_datos, v_confirmado
    from auth.users u
   where u.id = auth.uid();

  if v_id is null then
    return 'sin_sesion';
  end if;

  perform public.crear_perfil_de(v_id, v_email, v_datos);

  return case when v_confirmado then 'ok' else 'sin_confirmar' end;
end;
$$;

revoke all on function public.asegurar_perfil() from public, anon;
grant execute on function public.asegurar_perfil() to authenticated;

-- -------------------------------------------------------------
-- 5. completar_perfil: repone el perfil si falta, y exige el correo
--    confirmado. El resto, igual que en 0001.
-- -------------------------------------------------------------
create or replace function public.completar_perfil(
  p_nombre text,
  p_fecha  date
)
returns public.perfiles
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_perfil public.perfiles;
  v_anios  integer;
  v_modo   text;
begin
  if public.asegurar_perfil() <> 'ok' then
    raise exception 'Sin sesión' using errcode = '28000';
  end if;

  select * into v_perfil from public.perfiles where auth_id = auth.uid();

  if v_perfil.id is null then
    raise exception 'Sin sesión' using errcode = '28000';
  end if;

  if v_perfil.modo_edad is not null then
    raise exception 'El modo de edad ya está fijado' using errcode = '42501';
  end if;

  if p_fecha is null or p_fecha > current_date or p_fecha < '1900-01-01'::date then
    raise exception 'Fecha de nacimiento no válida' using errcode = '22023';
  end if;

  v_anios := extract(year from age(p_fecha))::integer;
  v_modo  := case
               when v_anios < 13 then 'nino'
               when v_anios < 18 then 'adolescente'
               else 'adulto'
             end;

  update public.perfiles
     set nombre           = coalesce(nullif(trim(p_nombre), ''), nombre),
         fecha_nacimiento = p_fecha,
         modo_edad        = v_modo
   where id = v_perfil.id
  returning * into v_perfil;

  return v_perfil;
end;
$$;

revoke all on function public.completar_perfil(text, date) from public, anon;
grant execute on function public.completar_perfil(text, date) to authenticated;

-- -------------------------------------------------------------
-- 6. gastar_creditos: tu perfil sale de mi_perfil_id(), así que sin
--    correo confirmado no se gasta nada. El resto, igual que en 0025.
-- -------------------------------------------------------------
create or replace function public.gastar_creditos(p_cantidad integer, p_motivo text default '')
returns table (creditos integer, creditos_extra integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil    uuid;
  v_del_plan  integer;
  v_del_extra integer;
  v_ilimitado boolean;
begin
  if p_cantidad is null or p_cantidad <= 0 then
    raise exception 'La cantidad debe ser mayor que cero' using errcode = '22023';
  end if;

  v_perfil := public.mi_perfil_id();
  if v_perfil is null then
    raise exception 'Sin sesión' using errcode = '28000';
  end if;

  -- Bloquea la fila para que dos pestañas a la vez no gasten el mismo crédito
  select p.creditos, p.creditos_extra, p.ilimitado
    into v_del_plan, v_del_extra, v_ilimitado
    from public.perfiles p
   where p.id = v_perfil
     for update;

  -- Sin límite: no se resta nada y el saldo se queda como está.
  if v_ilimitado then
    return query
      select p.creditos, p.creditos_extra from public.perfiles p where p.id = v_perfil;
    return;
  end if;

  if v_del_plan + v_del_extra < p_cantidad then
    raise exception 'Créditos insuficientes' using errcode = 'P0002';
  end if;

  v_del_plan  := least(v_del_plan, p_cantidad);
  v_del_extra := p_cantidad - v_del_plan;

  update public.perfiles p
     set creditos       = p.creditos - v_del_plan,
         creditos_extra = p.creditos_extra - v_del_extra
   where p.id = v_perfil;

  insert into public.movimientos (perfil_id, tipo, creditos, motivo)
  values (v_perfil, 'gasto', -p_cantidad, coalesce(p_motivo, ''));

  return query
    select p.creditos, p.creditos_extra from public.perfiles p where p.id = v_perfil;
end;
$$;

revoke all on function public.gastar_creditos(integer, text) from public, anon;
grant execute on function public.gastar_creditos(integer, text) to authenticated;

-- -------------------------------------------------------------
-- 7. Corregir el correo de una cuenta SIN confirmar
--    (te equivocaste al escribirlo, o ese buzón no existe).
--    Solo la llama el servidor (/api/cuenta/correo), y solo después
--    de comprobar la contraseña con Supabase Auth. Nadie con la clave
--    pública puede usarla para mirar qué correos hay dados de alta.
--    Devuelve la cuenta y cuántos segundos hace del último enlace.
-- -------------------------------------------------------------
create or replace function public.cuenta_sin_confirmar(p_email text)
returns table (id uuid, segundos integer)
language sql
stable
security definer
set search_path = public
as $$
  select u.id,
         coalesce(extract(epoch from now() - u.confirmation_sent_at), 1e6)::integer
    from auth.users u
   where lower(u.email) = lower(trim(p_email))
     and u.email_confirmed_at is null
     and u.phone_confirmed_at is null
   limit 1;
$$;

revoke all on function public.cuenta_sin_confirmar(text) from public, anon, authenticated;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.cuenta_sin_confirmar(text) to service_role';
  end if;
end $$;

-- =============================================================
-- Listo. Comprobación rápida (debe salir 0): cuentas sin perfil.
--   select count(*) from auth.users u
--    where not exists (select 1 from public.perfiles p where p.auth_id = u.id);
-- =============================================================
