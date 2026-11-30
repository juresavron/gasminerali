-- Public intake cannot read subscribers or analytics. Only existing GAS admins
-- can access reporting/export data; consent and unsubscribe secrets are immutable.
create table public.pet_newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and length(email) between 3 and 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  site_id text not null references public.sites(id),
  language text not null check (language in ('sl','en','it','hu','hr','cs','sk','sr','de')),
  status text not null default 'active' check (status in ('active','unsubscribed')),
  consent_version text not null check (consent_version = 'weekly-pet-2026-11-29'),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  unsubscribe_token text not null unique check (unsubscribe_token ~ '^[a-f0-9]{64}$')
);
create index pet_newsletter_site_date on public.pet_newsletter_subscribers(site_id, created_at desc);
create index pet_newsletter_created on public.pet_newsletter_subscribers(created_at);
alter table public.pet_newsletter_subscribers enable row level security;
revoke all on public.pet_newsletter_subscribers from public, anon, authenticated;
grant select on public.pet_newsletter_subscribers to authenticated;
grant update(status) on public.pet_newsletter_subscribers to authenticated;
create policy "GAS admins read subscribers" on public.pet_newsletter_subscribers for select to authenticated
  using ((select public.has_role(auth.uid(), 'admin')));
create policy "GAS admins unsubscribe" on public.pet_newsletter_subscribers for update to authenticated
  using ((select public.has_role(auth.uid(), 'admin'))) with check ((select public.has_role(auth.uid(), 'admin')));

create function public.touch_pet_newsletter_status() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    if new.status <> 'unsubscribed' then raise exception 'A fresh verified consent is required to reactivate' using errcode='22023'; end if;
    new.unsubscribed_at := now();
  end if;
  return new;
end;
$$;
revoke all on function public.touch_pet_newsletter_status() from public, anon, authenticated;
create trigger pet_newsletter_status before update on public.pet_newsletter_subscribers for each row execute function public.touch_pet_newsletter_status();

create function public.subscribe_pet_newsletter(_site_id text, _language text, _payload jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare mail text; expected_language text;
begin
  expected_language := case _site_id when 'si' then 'sl' when 'it' then 'it' when 'hu' then 'hu' when 'hr' then 'hr' when 'cz' then 'cs' when 'sk' then 'sk' when 'rs' then 'sr' when 'at' then 'de' when 'de' then 'de' when 'global' then 'en' end;
  if expected_language is null or _language is distinct from expected_language
    or not exists(select 1 from public.sites where id=_site_id)
    or jsonb_typeof(_payload) is distinct from 'object' or octet_length(_payload::text)>8192
    or jsonb_typeof(_payload->'email') is distinct from 'string'
    or _payload->'consent' is distinct from 'true'::jsonb
    or _payload->>'consentVersion' is distinct from 'weekly-pet-2026-11-29'
    or jsonb_typeof(_payload->'unsubscribeToken') is distinct from 'string'
    or (_payload->>'unsubscribeToken') !~ '^[a-f0-9]{64}$'
    or coalesce(_payload->>'website','') <> '' then
    raise exception 'Invalid newsletter signup' using errcode='22023';
  end if;
  mail := lower(public.inquiry_trim(_payload->>'email'));
  if not public.valid_inquiry_email(mail) then raise exception 'Invalid email' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtext('pet-newsletter:'||_site_id));
  perform pg_advisory_xact_lock(hashtext('pet-newsletter-email:'||mail));
  -- Never reveal, duplicate, transfer, rotate a token, or reactivate a suppressed address.
  if exists(select 1 from public.pet_newsletter_subscribers where email=mail) then return true; end if;
  if (select count(*) from public.pet_newsletter_subscribers where site_id=_site_id and created_at>now()-interval '10 minutes')>=30 then
    raise exception 'rate_limited' using errcode='P0001';
  end if;
  insert into public.pet_newsletter_subscribers(email,site_id,language,consent_version,unsubscribe_token)
    values(mail,_site_id,_language,'weekly-pet-2026-11-29',_payload->>'unsubscribeToken');
  return true;
end;
$$;
revoke all on function public.subscribe_pet_newsletter(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.subscribe_pet_newsletter(text,text,jsonb) to anon, authenticated;

create function public.unsubscribe_pet_newsletter(_token text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if _token is null or _token !~ '^[a-f0-9]{64}$' then raise exception 'Invalid token' using errcode='22023'; end if;
  update public.pet_newsletter_subscribers set status='unsubscribed'
    where unsubscribe_token=_token and status='active';
  -- Uniform response for unknown/already-used tokens; GET never changes status.
  return true;
end;
$$;
revoke all on function public.unsubscribe_pet_newsletter(text) from public, anon, authenticated;
grant execute on function public.unsubscribe_pet_newsletter(text) to anon, authenticated;

create table public.pet_page_events (
  id uuid primary key,
  site_id text not null references public.sites(id),
  page_key text not null check (page_key in ('/','/sell-pet','/buy-pet','/materials/pet-flakes','/materials/preform-regrind','/materials/pet-preforms','/blog','/blog/pet-flakes-quality','/blog/preform-regrind','/blog/selling-pet-preforms')),
  source text not null check (source in ('direct','search','social','email','referral','internal')),
  device text not null check (device in ('mobile','tablet','desktop')),
  created_at timestamptz not null default now()
);
create index pet_page_events_site_date on public.pet_page_events(site_id,created_at desc);
create index pet_page_events_created on public.pet_page_events(created_at);
alter table public.pet_page_events enable row level security;
revoke all on public.pet_page_events from public, anon, authenticated;
grant select on public.pet_page_events to authenticated;
create policy "GAS admins read page events" on public.pet_page_events for select to authenticated
  using ((select public.has_role(auth.uid(), 'admin')));

create function public.record_pet_page_view(_site_id text,_event_id uuid,_page_key text,_source text,_device text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if _event_id is null or not exists(select 1 from public.sites where id=_site_id)
    or _page_key is null or _page_key not in ('/','/sell-pet','/buy-pet','/materials/pet-flakes','/materials/preform-regrind','/materials/pet-preforms','/blog','/blog/pet-flakes-quality','/blog/preform-regrind','/blog/selling-pet-preforms')
    or _source is null or _source not in ('direct','search','social','email','referral','internal')
    or _device is null or _device not in ('mobile','tablet','desktop') then
    raise exception 'Invalid page event' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('pet-page-view:'||_site_id));
  if exists(select 1 from public.pet_page_events where id=_event_id) then return true; end if;
  if (select count(*) from public.pet_page_events where site_id=_site_id and created_at>now()-interval '1 minute')>=500 then return false; end if;
  delete from public.pet_page_events where created_at<now()-interval '90 days';
  insert into public.pet_page_events(id,site_id,page_key,source,device) values(_event_id,_site_id,_page_key,_source,_device) on conflict(id) do nothing;
  return true;
end;
$$;
revoke all on function public.record_pet_page_view(text,uuid,text,text,text) from public, anon, authenticated;
grant execute on function public.record_pet_page_view(text,uuid,text,text,text) to anon, authenticated;

create function public.pet_admin_dashboard(_site_id text default null,_days integer default 28)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare since_date date; since_time timestamptz; result jsonb;
begin
  if auth.uid() is null or not public.has_role(auth.uid(),'admin') then raise exception 'Admin access required' using errcode='42501'; end if;
  if _days is null or _days not in (7,28,90) or (_site_id is not null and not exists(select 1 from public.sites where id=_site_id)) then raise exception 'Invalid dashboard range' using errcode='22023'; end if;
  since_date := (now() at time zone 'Europe/Ljubljana')::date-(_days-1);
  since_time := since_date::timestamp at time zone 'Europe/Ljubljana';
  with views as (select * from public.pet_page_events where created_at>=since_time and (_site_id is null or site_id=_site_id)),
  inquiries as (select * from public.pet_inquiries where created_at>=since_time and (_site_id is null or site_id=_site_id)),
  subscribers as (select * from public.pet_newsletter_subscribers where _site_id is null or site_id=_site_id),
  daily_views as (select (created_at at time zone 'Europe/Ljubljana')::date "day",count(*) n from views group by 1),
  daily_inquiries as (select (created_at at time zone 'Europe/Ljubljana')::date "day",count(*) n from inquiries group by 1),
  daily_signups as (select (created_at at time zone 'Europe/Ljubljana')::date "day",count(*) n from subscribers where created_at>=since_time group by 1),
  calendar as (select since_date+g "day" from generate_series(0,_days-1) g),
  series as (select c."day",coalesce(v.n,0) views,coalesce(i.n,0) inquiries,coalesce(s.n,0) signups from calendar c left join daily_views v using("day") left join daily_inquiries i using("day") left join daily_signups s using("day")),
  pages as (select page_key page,count(*) views from views group by 1 order by 2 desc,1 limit 20),
  sources as (select source,count(*) views from views group by 1 order by 2 desc,1),
  devices as (select device,count(*) views from views group by 1 order by 2 desc,1),
  markets as (select site_id,count(*) views from views group by 1 order by 2 desc,1)
  select jsonb_build_object(
    'totals',jsonb_build_object('pageViews',(select count(*) from views),'inquiries',(select count(*) from inquiries),'sellerOffers',(select count(*) from inquiries where role='sell'),'buyerRequests',(select count(*) from inquiries where role='buy'),
      'newSubscribers',(select count(*) from subscribers where created_at>=since_time),'activeSubscribers',(select count(*) from subscribers where status='active'),'unsubscribed',(select count(*) from subscribers where status='unsubscribed'),
      'openInquiries',(select count(*) from public.pet_inquiries where status<>'closed' and (_site_id is null or site_id=_site_id))),
    'series',coalesce((select jsonb_agg(to_jsonb(s) order by "day") from series s),'[]'::jsonb),
    'pages',coalesce((select jsonb_agg(to_jsonb(p)) from pages p),'[]'::jsonb),
    'sources',coalesce((select jsonb_agg(to_jsonb(s)) from sources s),'[]'::jsonb),
    'devices',coalesce((select jsonb_agg(to_jsonb(d)) from devices d),'[]'::jsonb),
    'markets',coalesce((select jsonb_agg(to_jsonb(m)) from markets m),'[]'::jsonb),
    'latestViewAt',(select max(created_at) from views),'timezone','Europe/Ljubljana') into result;
  return result;
end;
$$;
revoke all on function public.pet_admin_dashboard(text,integer) from public, anon, authenticated;
grant execute on function public.pet_admin_dashboard(text,integer) to authenticated;
