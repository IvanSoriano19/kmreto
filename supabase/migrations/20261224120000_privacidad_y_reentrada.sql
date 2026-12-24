-- 1) Un compañero de grupo solo ve las actividades que cuentan en un grupo común.
-- 2) Salir de un grupo y volver a entrar no reinicia desde cuándo cuentas.

-- ── 1. Privacidad de las actividades ─────────────────────────────────────────
-- Misma regla que la vista `actividades_reto` (fechas del grupo, desde que se
-- unió su autor y deportes que cuentan): si cambia una, hay que cambiar la otra.
-- security definer para no aplicar el RLS de reto_miembros y retos en cada fila.
create or replace function public.actividad_compartida(autor uuid, fecha_act date, deporte_act text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.reto_miembros yo
    join public.reto_miembros el on el.reto_id = yo.reto_id
    join public.retos r on r.id = yo.reto_id
    where yo.user_id = auth.uid()
      and el.user_id = autor
      and fecha_act >= greatest(r.fecha_inicio, el.unido_el)
      and (r.fecha_fin is null or fecha_act <= r.fecha_fin)
      and (r.deportes is null or cardinality(r.deportes) = 0 or deporte_act = any (r.deportes))
  )
$$;

revoke execute on function public.actividad_compartida(uuid, date, text) from public, anon;
grant execute on function public.actividad_compartida(uuid, date, text) to authenticated;

drop policy if exists "Ver actividades propias y de compañeros" on public.actividades;
create policy "Ver actividades propias y las que cuentan en mis grupos" on public.actividades
  for select to authenticated
  using (user_id = (select auth.uid()) or public.actividad_compartida(user_id, fecha, deporte));

-- ── 2. Recordar la fecha de entrada de quien se sale ─────────────────────────
-- Sin políticas: solo la usan las funciones de abajo, no la API.
create table public.reto_salidas (
  reto_id uuid not null references public.retos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  unido_el date not null,
  primary key (reto_id, user_id)
);
create index reto_salidas_user_id_idx on public.reto_salidas (user_id);
alter table public.reto_salidas enable row level security;
revoke all on public.reto_salidas from anon, authenticated;

create or replace function public.recordar_salida_de_reto()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Si se está borrando el grupo o el perfil entero, no hay nada que recordar.
  if exists (select 1 from public.retos where id = old.reto_id)
     and exists (select 1 from public.profiles where id = old.user_id) then
    insert into public.reto_salidas (reto_id, user_id, unido_el)
    values (old.reto_id, old.user_id, old.unido_el)
    on conflict (reto_id, user_id) do update set unido_el = excluded.unido_el;
  end if;
  return null;
end
$$;
revoke execute on function public.recordar_salida_de_reto() from public, anon, authenticated;

create trigger recordar_salida_de_reto
  after delete on public.reto_miembros
  for each row execute function public.recordar_salida_de_reto();

create or replace function public.unirse_con_codigo(codigo text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  reto uuid;
  entrada_anterior date;
begin
  if auth.uid() is null then
    raise exception 'no_autenticado';
  end if;
  select id into reto from public.retos where codigo_invitacion = upper(trim(codigo));
  if reto is null then
    raise exception 'codigo_no_encontrado';
  end if;
  -- Quien ya estuvo en el grupo recupera su fecha de entrada y, con ella, sus km.
  delete from public.reto_salidas s
    where s.reto_id = reto and s.user_id = auth.uid()
    returning s.unido_el into entrada_anterior;
  insert into public.reto_miembros (reto_id, user_id, unido_el)
  values (reto, auth.uid(), coalesce(entrada_anterior, current_date))
  on conflict (reto_id, user_id) do nothing;
  return reto;
end
$$;
