-- Gas Minerali: tenant isolation and operator access adapted from Onlyworld.
-- Apply only to a dedicated Gas Minerali Supabase project, never Onlyworld's DB.
create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;
revoke all on public.user_roles from anon, authenticated;
create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke all on function public.has_role(uuid, public.app_role) from public;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;
grant select on public.user_roles to authenticated;
create policy "Read own role" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create table public.sites (
  id text primary key,
  name text not null,
  domain text unique,
  is_live boolean not null default false
);
alter table public.sites enable row level security;
grant select on public.sites to anon, authenticated;
create policy "Public site directory" on public.sites for select using (true);
insert into public.sites (id, name) values
  ('si', 'Slovenija'), ('it', 'Italia'), ('hu', 'Magyarország'),
  ('hr', 'Hrvatska'), ('cz', 'Česko'), ('sk', 'Slovensko'),
  ('rs', 'Srbija'), ('at', 'Österreich'), ('de', 'Deutschland'), ('global', 'International');

create table public.pet_inquiries (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites(id),
  role text not null check (role in ('sell', 'buy')),
  company text not null check (length(company) between 1 and 200),
  contact_name text not null check (length(contact_name) between 1 and 160),
  email text not null check (length(email) between 3 and 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  country text not null check (country in ('SI','IT','HU','HR','CZ','SK','RS','AT','DE','other')),
  material text not null check (material in ('flakes','regrind','preforms')),
  monthly_tonnes numeric not null check (monthly_tonnes > 0 and monthly_tonnes <= 1000000),
  color text not null check (length(color) between 1 and 100),
  application text not null check (application in ('strapping','film','bottler','preform-manufacturer','processor','other')),
  notes text not null default '' check (length(notes) <= 4000),
  language text not null check (language in ('sl','en','it','hu','hr','cs','sk','sr','de')),
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint application_matches_role check (
    (role = 'buy' and application in ('strapping','film','other')) or
    (role = 'sell' and application in ('bottler','preform-manufacturer','processor','other'))
  )
);
create index pet_inquiries_site_date_idx on public.pet_inquiries(site_id, created_at desc);
create index pet_inquiries_email_date_idx on public.pet_inquiries(email, created_at desc);
alter table public.pet_inquiries enable row level security;
revoke all on public.pet_inquiries from anon, authenticated;
grant select on public.pet_inquiries to authenticated;
grant update (status) on public.pet_inquiries to authenticated;
create policy "Operators read inbox" on public.pet_inquiries for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
create policy "Operators manage workflow" on public.pet_inquiries for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create function public.touch_pet_inquiry() returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at := now(); return new; end; $$;
create trigger pet_inquiries_updated before update on public.pet_inquiries
for each row execute function public.touch_pet_inquiry();

-- A public form may create a request, but may never read contact details or
-- choose its workflow status. Limits are locked per site to prevent races.
create function public.submit_pet_inquiry(_site_id text, _payload jsonb)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
  new_id uuid;
  mail text;
  recent_total integer;
  recent_email integer;
begin
  if jsonb_typeof(_payload) is distinct from 'object' then
    raise exception 'Invalid inquiry' using errcode = '22023';
  end if;
  if not exists (select 1 from public.sites where id = _site_id) then
    raise exception 'Unknown site' using errcode = '22023';
  end if;
  mail := lower(trim(_payload->>'email'));
  perform pg_advisory_xact_lock(hashtext('pet-intake:' || _site_id));
  select count(*) into recent_total from public.pet_inquiries
    where site_id = _site_id and created_at > now() - interval '1 minute';
  select count(*) into recent_email from public.pet_inquiries
    where site_id = _site_id and email = mail and created_at > now() - interval '10 minutes';
  if recent_total >= 30 or recent_email >= 3 then
    raise exception 'rate_limited: please try again later' using errcode = 'P0001';
  end if;
  insert into public.pet_inquiries
    (site_id, role, company, contact_name, email, country, material,
     monthly_tonnes, color, application, notes, language)
  values
    (_site_id, trim(_payload->>'role'), trim(_payload->>'company'),
     trim(_payload->>'contactName'), mail, trim(_payload->>'country'),
     trim(_payload->>'material'), (_payload->>'monthlyTonnes')::numeric,
     trim(_payload->>'color'), trim(_payload->>'application'),
     trim(coalesce(_payload->>'notes', '')), trim(_payload->>'language'))
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.submit_pet_inquiry(text, jsonb) from public;
grant execute on function public.submit_pet_inquiry(text, jsonb) to anon, authenticated;

-- Provision admins manually after creating users in Supabase Auth:
-- insert into public.user_roles(user_id, role) values ('<auth-user-uuid>', 'admin');
-- No automatic first-user or email-based administrator bootstrap.
