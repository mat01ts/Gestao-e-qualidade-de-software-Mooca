-- =====================================================================
-- Studio R.A - banco de dados (Supabase / Postgres)
-- Rode este arquivo inteiro no SQL Editor do Supabase.
-- ANTES de rodar: troque os dois e-mails na seção "LOGINS" (final do arquivo)
-- pelos e-mails reais da Rosilene e da Robervania.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- tabelas ----------
create table if not exists professionals (
  id          text primary key,
  name        text not null,
  initials    text not null,
  role        text not null default '',
  whats       text not null,                       -- só dígitos, com 55
  days        int[] not null default '{1,2,3,4,5,6}',        -- 0=dom ... 6=sáb
  start_time  text not null default '08:00',
  end_time    text not null default '18:00',
  step_min    int  not null default 60 check (step_min between 15 and 240),
  sort        int  not null default 0
);

-- quem entra no painel de cada profissional (e-mail do login)
create table if not exists staff (
  email           text primary key,
  professional_id text not null references professionals(id) on delete cascade
);

create table if not exists services (
  id              uuid primary key default gen_random_uuid(),
  professional_id text not null references professionals(id) on delete cascade,
  name            text not null check (length(trim(name)) > 0),
  price           numeric(10,2) not null default 0 check (price >= 0),
  duration_min    int not null default 60 check (duration_min between 5 and 600),
  active          boolean not null default true,
  sort            int not null default 0
);

create table if not exists closed_days (
  professional_id text not null references professionals(id) on delete cascade,
  day             date not null,
  primary key (professional_id, day)
);

create table if not exists payment_methods (
  name text primary key,
  sort int not null default 0
);

create table if not exists bookings (
  id              uuid primary key default gen_random_uuid(),
  professional_id text not null references professionals(id) on delete cascade,
  service_id      uuid references services(id) on delete set null,
  service_name    text not null default '',
  price           numeric(10,2) not null default 0,
  day             date not null,
  slot            text not null check (slot ~ '^[0-2][0-9]:[0-5][0-9]$'),
  client_name     text not null check (length(trim(client_name)) between 2 and 80),
  client_phone    text not null default '' check (client_phone ~ '^[0-9]{0,13}$'),
  payment         text not null default '' check (length(payment) <= 40),
  status          text not null default 'novo'
                  check (status in ('novo','confirmado','concluido','cancelado','bloqueado')),
  manual          boolean not null default false,
  created_at      timestamptz not null default now()
);

-- impede dois agendamentos no mesmo horário (cancelado libera o horário)
create unique index if not exists bookings_one_per_slot
  on bookings (professional_id, day, slot) where status <> 'cancelado';
create index if not exists bookings_by_day on bookings (professional_id, day);

-- ---------- funções ----------
create or replace function is_staff_of(pid text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from staff
    where professional_id = pid and email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Cliente (sem login) não escolhe preço nem status: o banco preenche e valida,
-- exige telefone e limita pedidos (contra robôs).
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

drop trigger if exists bookings_guard_trg on bookings;
create trigger bookings_guard_trg before insert on bookings
  for each row execute function bookings_guard();

-- Visão pública: só mostra QUAIS horários estão ocupados, sem nome nem telefone.
create or replace view public_slots as
  select professional_id, day, slot from bookings where status <> 'cancelado';
grant select on public_slots to anon, authenticated;

-- ---------- segurança (RLS) ----------
alter table professionals    enable row level security;
alter table staff            enable row level security;
alter table services         enable row level security;
alter table closed_days      enable row level security;
alter table payment_methods  enable row level security;
alter table bookings         enable row level security;

-- leitura pública do que a cliente precisa ver
drop policy if exists pub_read_pro  on professionals;   create policy pub_read_pro  on professionals   for select using (true);
drop policy if exists pub_read_svc  on services;        create policy pub_read_svc  on services        for select using (true);
drop policy if exists pub_read_cd   on closed_days;     create policy pub_read_cd   on closed_days     for select using (true);
drop policy if exists pub_read_pay  on payment_methods; create policy pub_read_pay  on payment_methods for select using (true);

-- profissional edita só o que é dela
drop policy if exists staff_pro on professionals;
create policy staff_pro on professionals for update using (is_staff_of(id)) with check (is_staff_of(id));

drop policy if exists staff_svc on services;
create policy staff_svc on services for all using (is_staff_of(professional_id)) with check (is_staff_of(professional_id));

drop policy if exists staff_cd on closed_days;
create policy staff_cd on closed_days for all using (is_staff_of(professional_id)) with check (is_staff_of(professional_id));

drop policy if exists staff_pay on payment_methods;
create policy staff_pay on payment_methods for all
  using (exists (select 1 from staff where email = lower(coalesce(auth.jwt() ->> 'email',''))))
  with check (exists (select 1 from staff where email = lower(coalesce(auth.jwt() ->> 'email',''))));

drop policy if exists staff_self on staff;
create policy staff_self on staff for select using (email = lower(coalesce(auth.jwt() ->> 'email','')));

-- agendamentos: qualquer pessoa cria (o trigger valida), só a dona lê e altera
drop policy if exists anyone_book on bookings;
create policy anyone_book on bookings for insert with check (true);

drop policy if exists staff_book on bookings;
create policy staff_book on bookings for all using (is_staff_of(professional_id)) with check (is_staff_of(professional_id));

grant usage on schema public to anon, authenticated;
grant select on professionals, services, closed_days, payment_methods to anon, authenticated;
grant insert on bookings to anon;
grant select, insert, update, delete on bookings, services, closed_days, payment_methods to authenticated;
grant update on professionals to authenticated;
grant select on staff to authenticated;

-- tempo real para o painel
do $$ begin
  alter publication supabase_realtime add table bookings;
exception when others then null; end $$;

-- ---------- dados iniciais ----------
insert into professionals (id, name, initials, role, whats, days, sort) values
  ('robervania', 'Robervania Porto', 'RP', 'Unhas e sobrancelhas', '5511984831964', '{1,2,3,4,5,6}', 1),
  ('rosilene',   'Rosilene Leal',    'RL', 'Cabelo e tratamentos', '5511986970978', '{1,2,3,4,5,6}', 2)
on conflict (id) do nothing;

insert into payment_methods (name, sort) values
  ('Pix',1), ('Dinheiro',2), ('Cartão de débito',3), ('Cartão de crédito',4)
on conflict do nothing;

-- Serviços de EXEMPLO. Elas editam ou apagam no painel.
insert into services (professional_id, name, price, duration_min, sort)
select * from (values
  ('rosilene','Escova modelada',60,60,1),
  ('rosilene','Hidratação profunda',80,60,2),
  ('rosilene','Corte feminino',90,60,3),
  ('robervania','Manicure',35,45,1),
  ('robervania','Pé e mão',65,90,2),
  ('robervania','Design de sobrancelha',40,30,3)
) as v(professional_id, name, price, duration_min, sort)
where not exists (select 1 from services);

-- ---------- LOGINS ----------
-- 1) No Supabase: Authentication > Users > Add user (e-mail + senha) para cada uma.
-- 2) Troque os e-mails abaixo pelos MESMOS e-mails dos usuários criados.
insert into staff (email, professional_id) values
  ('rosilene@EXEMPLO.com',   'rosilene'),
  ('robervania@EXEMPLO.com', 'robervania')
on conflict (email) do update set professional_id = excluded.professional_id;
