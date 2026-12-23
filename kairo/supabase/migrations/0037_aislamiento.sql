-- =============================================================
-- 0037 · AISLAMIENTO ENTRE CUENTAS (auditoría del 23-12)
--
-- Las reglas de antes ya impedían LEER o CAMBIAR lo de otra cuenta.
-- Pero al CREAR una fila solo se miraba que fuera tuya, no que lo que
-- enlaza también lo fuera. Así se podía:
--   · enganchar un resultado tuyo al Co-Work de otra persona y dejarle
--     sin hacer el de ese día (solo cabe uno por Co-Work y día);
--   · abrir una conversación con la Mente de otro, o un repaso con el
--     estudio de otro (no se veía nada ajeno, pero quedaba enlazado).
-- Y el número de Telegram se podía escribir a mano desde el navegador,
-- saltándose el código de verificación: el bot de Kairo acababa
-- mandando tus avisos al Telegram de otra persona.
--
-- Se puede pegar más de una vez: no borra datos.
-- =============================================================

-- ¿Es mío este Co-Work / esta conversación / esta Mente / este estudio?
-- Con security definer para no depender de las reglas de cada tabla.
create or replace function public.es_mio(p_tabla text, p_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_yo uuid := public.mi_perfil_id();
  v_ok boolean := false;
begin
  if p_id is null then return true; end if;   -- sin enlace: nada que comprobar
  if v_yo is null then return false; end if;
  if p_tabla = 'coworks' then
    select exists(select 1 from public.coworks where id = p_id and perfil_id = v_yo) into v_ok;
  elsif p_tabla = 'conversaciones' then
    select exists(select 1 from public.conversaciones where id = p_id and perfil_id = v_yo) into v_ok;
  elsif p_tabla = 'mentes' then
    select exists(select 1 from public.mentes where id = p_id and perfil_id = v_yo) into v_ok;
  elsif p_tabla = 'estudios' then
    select exists(select 1 from public.estudios where id = p_id and perfil_id = v_yo) into v_ok;
  end if;
  return v_ok;
end;
$$;
revoke all on function public.es_mio(text, uuid) from public, anon;
grant execute on function public.es_mio(text, uuid) to authenticated, service_role;

-- Resultados de Co-Works: el Co-Work y la conversación, también tuyos.
drop policy if exists cowork_resultados_mios on public.cowork_resultados;
create policy cowork_resultados_mios on public.cowork_resultados
  for all
  using (perfil_id = (select public.mi_perfil_id()))
  with check (
    perfil_id = (select public.mi_perfil_id())
    and public.es_mio('coworks', cowork_id)
    and public.es_mio('conversaciones', conversacion_id)
  );

-- Conversaciones: la Mente, también tuya.
drop policy if exists conv_todo on public.conversaciones;
create policy conv_todo on public.conversaciones
  for all
  using (perfil_id = (select public.mi_perfil_id()))
  with check (perfil_id = (select public.mi_perfil_id()) and public.es_mio('mentes', mente_id));

-- Repasos y sesiones de estudio: el estudio, también tuyo.
drop policy if exists estudio_repaso_mio on public.estudio_repaso;
create policy estudio_repaso_mio on public.estudio_repaso
  for all to authenticated
  using (perfil_id = (select public.mi_perfil_id()))
  with check (perfil_id = (select public.mi_perfil_id()) and public.es_mio('estudios', estudio_id));

drop policy if exists estudio_sesiones_mias on public.estudio_sesiones;
create policy estudio_sesiones_mias on public.estudio_sesiones
  for all to authenticated
  using (perfil_id = (select public.mi_perfil_id()))
  with check (perfil_id = (select public.mi_perfil_id()) and public.es_mio('estudios', estudio_id));

-- Terminar un Co-Work: la conversación que se enlaza, también tuya.
create or replace function public.terminar_mi_cowork(
  p_resultado    uuid,
  p_estado       text,
  p_contenido    text default '',
  p_fuentes      jsonb default null,
  p_modelo       text default null,
  p_conversacion uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_perfil uuid;
  v_cowork uuid;
begin
  if p_estado not in ('ok', 'sin_creditos', 'error') then
    raise exception 'Estado no válido: %', p_estado using errcode = '22023';
  end if;
  v_perfil := public.mi_perfil_id();
  if v_perfil is null then
    raise exception 'Sin sesión' using errcode = '28000';
  end if;
  if p_conversacion is not null and not exists (
    select 1 from public.conversaciones where id = p_conversacion and perfil_id = v_perfil
  ) then
    raise exception 'Esa conversación no es tuya' using errcode = '42501';
  end if;
  update public.cowork_resultados
     set estado          = p_estado,
         contenido       = left(coalesce(p_contenido, ''), 40000),
         fuentes         = p_fuentes,
         modelo          = p_modelo,
         conversacion_id = p_conversacion
   where id = p_resultado
     and perfil_id = v_perfil
  returning cowork_id into v_cowork;
  if v_cowork is not null then
    update public.coworks set ultima_vez = now() where id = v_cowork;
  end if;
end;
$$;
revoke all on function public.terminar_mi_cowork(uuid, text, text, jsonb, text, uuid) from public, anon;
grant execute on function public.terminar_mi_cowork(uuid, text, text, jsonb, text, uuid) to authenticated, service_role;

-- Telegram: solo lo escribe el servidor, después de comprobar el código.
revoke update (telegram_chat_id) on table public.perfiles from authenticated;

-- Listo. Si no da error, cada cosa nueva solo puede enlazar con lo tuyo.
