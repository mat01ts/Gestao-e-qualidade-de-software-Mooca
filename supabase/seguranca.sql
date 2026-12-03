-- =====================================================================
-- Studio R.A - reforço contra pedidos falsos em massa
-- Rode uma vez no SQL Editor do Supabase (já incluído no schema.sql para
-- instalações novas). Pode rodar de novo sem problema.
-- =====================================================================
create or replace function bookings_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare s services; p professionals;
begin
  if auth.uid() is not null and is_staff_of(new.professional_id) then
    return new;                                     -- profissional pode tudo
  end if;
  select * into p from professionals where id = new.professional_id;
  if not found then raise exception 'profissional invalida'; end if;
  select * into s from services
    where id = new.service_id and professional_id = new.professional_id and active;
  if not found then raise exception 'servico invalido'; end if;
  if new.day < current_date then raise exception 'data passada'; end if;
  if new.day > current_date + 120 then raise exception 'data distante'; end if;
  if not (extract(dow from new.day)::int = any (p.days)) then raise exception 'dia sem atendimento'; end if;
  if exists (select 1 from closed_days where professional_id = p.id and day = new.day) then
    raise exception 'dia fechado';
  end if;
  -- telefone obrigatório (DDD + número)
  if length(coalesce(new.client_phone, '')) not between 10 and 11 then
    raise exception 'telefone invalido';
  end if;
  -- no máximo 2 pedidos aguardando aprovação por telefone
  if (select count(*) from bookings
        where client_phone = new.client_phone and status = 'novo' and day >= current_date) >= 2 then
    raise exception 'limite por telefone';
  end if;
  -- freio contra robô: no máximo 12 pedidos novos por hora por profissional
  if (select count(*) from bookings
        where professional_id = new.professional_id and status = 'novo' and not manual
          and created_at > now() - interval '1 hour') >= 12 then
    raise exception 'limite por hora';
  end if;
  new.service_name := s.name;
  new.price        := s.price;
  new.status       := 'novo';
  new.manual       := false;
  new.created_at   := now();
  return new;
end $$;
