-- Additive rollout: original page counts remain available as legacy history.
alter table public.pet_inquiries add column is_test boolean not null default false;
alter table public.pet_newsletter_subscribers add column is_test boolean not null default false;
update public.pet_inquiries set is_test=true where company in ('GAS DEPLOYMENT TEST 2026-11-29 SELLER','GAS DEPLOYMENT TEST 2026-11-29 BUYER')
  and notes like 'Technical deployment verification only.%';

create table public.pet_traffic_events (
  id uuid primary key,
  site_id text not null references public.sites(id),
  visitor_id uuid not null,
  session_id uuid not null,
  page_key text not null check (page_key in ('/','/sell-pet','/buy-pet','/materials/pet-flakes','/materials/preform-regrind','/materials/pet-preforms','/blog','/blog/pet-flakes-quality','/blog/preform-regrind','/blog/selling-pet-preforms')),
  action text not null check (action in ('page','seller_open','buyer_open','whatsapp','email','phone')),
  source text not null check (source in ('direct','search','social','email','referral','google','bing','duckduckgo','linkedin','facebook','instagram','whatsapp','ai')),
  channel text not null check (channel in ('direct','search','social','email','referral','paid','ai')),
  campaign text check (campaign ~* '^[a-z0-9][a-z0-9 _.-]{0,79}$'),
  country text check (country ~ '^[A-Z]{2}$' and country not in ('XX','T1')),
  device text not null check (device in ('mobile','tablet','desktop')),
  created_at timestamptz not null default now()
);
create index pet_traffic_site_time on public.pet_traffic_events(site_id,created_at desc);
create index pet_traffic_session_time on public.pet_traffic_events(site_id,session_id,created_at desc);
create index pet_traffic_time on public.pet_traffic_events(created_at);
alter table public.pet_traffic_events enable row level security;
revoke all on public.pet_traffic_events from public,anon,authenticated;
grant select on public.pet_traffic_events to authenticated;
create policy "GAS admins read visitor events" on public.pet_traffic_events for select to authenticated using ((select public.has_role(auth.uid(),'admin')));

create function public.record_pet_traffic(_site_id text,_event jsonb) returns boolean
language plpgsql security definer set search_path='' as $$
declare event_id uuid; visitor uuid; session uuid;
begin
  if not exists(select 1 from public.sites where id=_site_id and domain is not null)
    or jsonb_typeof(_event) is distinct from 'object' or octet_length(_event::text)>2048
    or (_event->>'id') is null or (_event->>'visitor_id') is null or (_event->>'session_id') is null
    or (_event->>'id') !~* '^[a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12}$'
    or (_event->>'visitor_id') !~* '^[a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12}$'
    or (_event->>'session_id') !~* '^[a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12}$'
    or coalesce(_event->>'page_key','') not in ('/','/sell-pet','/buy-pet','/materials/pet-flakes','/materials/preform-regrind','/materials/pet-preforms','/blog','/blog/pet-flakes-quality','/blog/preform-regrind','/blog/selling-pet-preforms')
    or coalesce(_event->>'action','') not in ('page','seller_open','buyer_open','whatsapp','email','phone')
    or coalesce(_event->>'source','') not in ('direct','search','social','email','referral','google','bing','duckduckgo','linkedin','facebook','instagram','whatsapp','ai')
    or coalesce(_event->>'channel','') not in ('direct','search','social','email','referral','paid','ai')
    or coalesce(_event->>'device','') not in ('mobile','tablet','desktop')
    or (_event->>'campaign') is not null and (_event->>'campaign') !~* '^[a-z0-9][a-z0-9 _.-]{0,79}$'
    or (_event->>'country') is not null and ((_event->>'country') !~ '^[A-Z]{2}$' or (_event->>'country') in ('XX','T1'))
    or exists(select 1 from jsonb_object_keys(_event) k where k not in ('id','visitor_id','session_id','page_key','action','source','channel','campaign','country','device')) then
    raise exception 'Invalid traffic event' using errcode='22023';
  end if;
  event_id:=(_event->>'id')::uuid; visitor:=(_event->>'visitor_id')::uuid; session:=(_event->>'session_id')::uuid;
  perform pg_advisory_xact_lock(hashtext('pet-traffic:'||_site_id));
  if exists(select 1 from public.pet_traffic_events where id=event_id) then return true; end if;
  if exists(select 1 from public.pet_traffic_events where site_id=_site_id and session_id=session and visitor_id<>visitor) then
    raise exception 'Invalid session identity' using errcode='22023';
  end if;
  if (select count(*) from public.pet_traffic_events where site_id=_site_id and created_at>now()-interval '1 minute')>=500
    or (select count(*) from public.pet_traffic_events where site_id=_site_id and session_id=session and created_at>now()-interval '1 minute')>=60 then return false; end if;
  delete from public.pet_traffic_events where created_at<now()-interval '90 days';
  insert into public.pet_traffic_events(id,site_id,visitor_id,session_id,page_key,action,source,channel,campaign,country,device)
    values(event_id,_site_id,visitor,session,_event->>'page_key',_event->>'action',_event->>'source',_event->>'channel',_event->>'campaign',_event->>'country',_event->>'device') on conflict(id) do nothing;
  return true;
end; $$;
revoke all on function public.record_pet_traffic(text,jsonb) from public,anon,authenticated;
grant execute on function public.record_pet_traffic(text,jsonb) to anon,authenticated;

create function public.pet_admin_dashboard_v2(_site_id text default null,_days integer default 28)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare since_date date; since_time timestamptz; result jsonb;
begin
  if auth.uid() is null or not public.has_role(auth.uid(),'admin') then raise exception 'Admin access required' using errcode='42501'; end if;
  if _days is null or _days not in (1,7,28,90) or (_site_id is not null and not exists(select 1 from public.sites where id=_site_id)) then raise exception 'Invalid dashboard range' using errcode='22023'; end if;
  since_date:=(now() at time zone 'Europe/Ljubljana')::date-(_days-1);
  since_time:=since_date::timestamp at time zone 'Europe/Ljubljana';
  with events as (select * from public.pet_traffic_events where created_at>=since_time and created_at<=now() and (_site_id is null or site_id=_site_id)),
  views as (select * from events where action='page'),
  inquiries as (select * from public.pet_inquiries where not is_test and created_at>=since_time and (_site_id is null or site_id=_site_id)),
  subscribers as (select * from public.pet_newsletter_subscribers where not is_test and (_site_id is null or site_id=_site_id)),
  daily as (select (created_at at time zone 'Europe/Ljubljana')::date "day",count(*) views,count(distinct (site_id,visitor_id)) visitors,count(distinct (site_id,session_id)) sessions from views group by 1),
  calendar as (select since_date+g "day" from generate_series(0,_days-1) g),
  series as (select c."day",coalesce(d.views,0) views,coalesce(d.visitors,0) visitors,coalesce(d.sessions,0) sessions from calendar c left join daily d using("day")),
  pages as (select page_key page,count(*) views,count(distinct (site_id,visitor_id)) visitors from views group by 1 order by 2 desc,1),
  sources as (select source,channel,count(*) views,count(distinct (site_id,visitor_id)) visitors from views group by 1,2 order by 3 desc,1,2),
  devices as (select device,count(*) views,count(distinct (site_id,visitor_id)) visitors from views group by 1 order by 2 desc,1),
  markets as (select site_id,count(*) views,count(distinct visitor_id) visitors,count(distinct session_id) sessions from views group by 1 order by 2 desc,1),
  countries as (select coalesce(country,'unknown') country,count(*) views,count(distinct (site_id,visitor_id)) visitors from views group by 1 order by 2 desc,1 limit 30),
  campaigns as (select campaign,source,count(*) views,count(distinct (site_id,visitor_id)) visitors from views where campaign is not null group by 1,2 order by 3 desc,1 limit 30),
  actions as (select action,count(*) clicks,count(distinct (site_id,visitor_id)) visitors from events where action<>'page' group by 1 order by 2 desc,1),
  session_depth as (select site_id,session_id,count(*) views from views group by 1,2)
  select jsonb_build_object('totals',jsonb_build_object(
    'pageViews',(select count(*) from views),'visitors',(select count(distinct (site_id,visitor_id)) from views),'sessions',(select count(*) from session_depth),
    'activeVisitors',(select count(distinct (site_id,visitor_id)) from public.pet_traffic_events where created_at>=now()-interval '5 minutes' and created_at<=now() and (_site_id is null or site_id=_site_id)),
    'engagedSessions',(select count(*) from session_depth where views>=2),'contactClicks',(select count(*) from events where action in ('whatsapp','email','phone')),
    'legacyPageViews',(select count(*) from public.pet_page_events where created_at>=since_time and (_site_id is null or site_id=_site_id)),
    'inquiries',(select count(*) from inquiries),'sellerOffers',(select count(*) from inquiries where role='sell'),'buyerRequests',(select count(*) from inquiries where role='buy'),
    'newSubscribers',(select count(*) from subscribers where created_at>=since_time),'activeSubscribers',(select count(*) from subscribers where status='active'),
    'unsubscribed',(select count(*) from subscribers where status='unsubscribed'),
    'openInquiries',(select count(*) from public.pet_inquiries where not is_test and status<>'closed' and (_site_id is null or site_id=_site_id)),
    'testInquiries',(select count(*) from public.pet_inquiries where is_test and created_at>=since_time and (_site_id is null or site_id=_site_id))),
    'series',coalesce((select jsonb_agg(to_jsonb(s) order by "day") from series s),'[]'::jsonb),
    'pages',coalesce((select jsonb_agg(to_jsonb(p)) from pages p),'[]'::jsonb),
    'sources',coalesce((select jsonb_agg(to_jsonb(s)) from sources s),'[]'::jsonb),
    'devices',coalesce((select jsonb_agg(to_jsonb(d)) from devices d),'[]'::jsonb),
    'markets',coalesce((select jsonb_agg(to_jsonb(m)) from markets m),'[]'::jsonb),
    'countries',coalesce((select jsonb_agg(to_jsonb(c)) from countries c),'[]'::jsonb),
    'campaigns',coalesce((select jsonb_agg(to_jsonb(c)) from campaigns c),'[]'::jsonb),
    'actions',coalesce((select jsonb_agg(to_jsonb(a)) from actions a),'[]'::jsonb),
    'latestViewAt',(select max(created_at) from views),
    'measurementStartedAt',(select min(created_at) from public.pet_traffic_events where action='page' and (_site_id is null or site_id=_site_id)),
    'timezone','Europe/Ljubljana') into result;
  return result;
end; $$;
revoke all on function public.pet_admin_dashboard_v2(text,integer) from public,anon,authenticated;
grant execute on function public.pet_admin_dashboard_v2(text,integer) to authenticated;
