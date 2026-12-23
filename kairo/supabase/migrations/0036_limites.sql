-- =============================================================
-- 0036 · LÍMITE DE PETICIONES COMPARTIDO (seguridad, 23-12)
--
-- Hasta ahora el "como mucho N peticiones por minuto" vivía en la
-- memoria de cada servidor. Vercel abre muchos a la vez, así que quien
-- quisiera abusar (voz, chat, estudio) solo tenía que repartir sus
-- peticiones entre ellos. Aquí se cuenta en la base de datos, una sola
-- cuenta para todos los servidores.
--
-- No se guarda ninguna IP ni ningún correo: la clave llega ya resumida
-- (un hash), y las filas se borran solas al día siguiente.
-- Solo el servidor puede usarla (service_role); el navegador no.
-- Se puede pegar las veces que haga falta: no borra datos.
-- =============================================================

create table if not exists public.limites (
  clave   text        not null,
  ventana timestamptz not null,
  cuenta  integer     not null default 0,
  primary key (clave, ventana)
);

alter table public.limites enable row level security;
revoke all on table public.limites from public, anon, authenticated;

create or replace function public.contar_peticion(p_clave text, p_max integer, p_segundos integer)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_ventana timestamptz;
  v_cuenta  integer;
begin
  if p_clave is null or p_max is null or p_segundos is null or p_max < 1 or p_segundos < 1 then
    return true;
  end if;
  v_ventana := to_timestamp(floor(extract(epoch from now()) / p_segundos) * p_segundos);
  insert into public.limites (clave, ventana, cuenta)
  values (left(p_clave, 120), v_ventana, 1)
  on conflict (clave, ventana) do update set cuenta = public.limites.cuenta + 1
  returning cuenta into v_cuenta;
  -- Limpieza de vez en cuando (1 de cada 200 llamadas): lo de ayer sobra.
  if random() < 0.005 then
    delete from public.limites where ventana < now() - interval '1 day';
  end if;
  return v_cuenta <= p_max;
end;
$$;

revoke all on function public.contar_peticion(text, integer, integer) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.contar_peticion(text, integer, integer) to service_role';
  end if;
end $$;

-- Listo. Si no da error, el límite ya es uno para todos los servidores.
