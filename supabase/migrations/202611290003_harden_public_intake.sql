-- Public PostgREST callers must meet the same contract as the website API.
-- Existing business records and workflow permissions remain unchanged.
alter table public.pet_inquiries
  add column request_id uuid,
  add column request_fingerprint text check (request_fingerprint is null or length(request_fingerprint) = 64);
create unique index pet_inquiries_request_id_idx
  on public.pet_inquiries(site_id, request_id) where request_id is not null;

-- Match JavaScript String.trim(), including non-ASCII whitespace. Preserve
-- meaningful line breaks inside notes rather than flattening the text.
create function public.inquiry_trim(_value text)
returns text language sql immutable strict set search_path = pg_catalog
as $$
  select btrim(_value,
    chr(9)||chr(10)||chr(11)||chr(12)||chr(13)||chr(32)||chr(160)||chr(5760)||
    chr(8192)||chr(8193)||chr(8194)||chr(8195)||chr(8196)||chr(8197)||chr(8198)||
    chr(8199)||chr(8200)||chr(8201)||chr(8202)||chr(8232)||chr(8233)||chr(8239)||
    chr(8287)||chr(12288)||chr(65279))
$$;
revoke all on function public.inquiry_trim(text) from public, anon, authenticated;

create function public.valid_inquiry_email(_email text)
returns boolean language sql immutable strict set search_path = pg_catalog
as $$
  select length(_email) <= 254
    and length(_email) - length(replace(_email, '@', '')) = 1
    and length(split_part(_email, '@', 1)) between 1 and 64
    and left(split_part(_email, '@', 1), 1) <> '.'
    and right(split_part(_email, '@', 1), 1) <> '.'
    and strpos(split_part(_email, '@', 1), '..') = 0
    and split_part(_email, '@', 1) ~ '^[A-Za-z0-9!#$%&''*+/=?^_`{|}~.-]+$'
    and split_part(_email, '@', 2) ~ '^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])$'
$$;
revoke all on function public.valid_inquiry_email(text) from public, anon, authenticated;

-- The optional third argument preserves existing two-argument RPC clients.
drop function public.submit_pet_inquiry(text, jsonb);
create function public.submit_pet_inquiry(_site_id text, _payload jsonb, _request_id uuid default null)
returns uuid language plpgsql security definer set search_path = pg_catalog, public, pg_temp
as $$
declare
  field text;
  quantity_field text;
  quantity numeric;
  inquiry_frequency text;
  mail text;
  normalized jsonb;
  fingerprint text;
  existing_id uuid;
  existing_fingerprint text;
  new_id uuid;
  recent_total integer;
  recent_email integer;
begin
  if jsonb_typeof(_payload) is distinct from 'object' or octet_length(_payload::text) > 32768 then
    raise exception 'Invalid inquiry' using errcode = '22023';
  end if;
  if not exists (select 1 from public.sites where id = _site_id) then
    raise exception 'Unknown site' using errcode = '22023';
  end if;
  foreach field in array array['role','company','contactName','email','country','material','color','application','language'] loop
    if jsonb_typeof(_payload->field) is distinct from 'string' then
      raise exception 'Invalid inquiry' using errcode = '22023';
    end if;
  end loop;
  foreach field in array array['notes','location','timing'] loop
    if _payload ? field and jsonb_typeof(_payload->field) not in ('string','null') then
      raise exception 'Invalid inquiry' using errcode = '22023';
    end if;
  end loop;
  quantity_field := case when _payload ? 'quantityTonnes' then 'quantityTonnes' else 'monthlyTonnes' end;
  if jsonb_typeof(_payload->quantity_field) is distinct from 'number' then
    raise exception 'Invalid inquiry' using errcode = '22023';
  end if;
  quantity := trim_scale((_payload->>quantity_field)::numeric);
  inquiry_frequency := case when quantity_field = 'quantityTonnes' then 'to-confirm' else 'recurring' end;
  if _payload ? 'frequency' then
    if jsonb_typeof(_payload->'frequency') is distinct from 'string' then
      raise exception 'Invalid inquiry' using errcode = '22023';
    end if;
    inquiry_frequency := public.inquiry_trim(_payload->>'frequency');
  end if;
  mail := lower(public.inquiry_trim(_payload->>'email'));
  normalized := jsonb_build_object(
    'role', public.inquiry_trim(_payload->>'role'),
    'company', public.inquiry_trim(_payload->>'company'),
    'contactName', public.inquiry_trim(_payload->>'contactName'),
    'email', mail,
    'country', public.inquiry_trim(_payload->>'country'),
    'material', public.inquiry_trim(_payload->>'material'),
    'quantityTonnes', quantity,
    'frequency', inquiry_frequency,
    'location', public.inquiry_trim(coalesce(_payload->>'location', '')),
    'timing', public.inquiry_trim(coalesce(_payload->>'timing', '')),
    'color', public.inquiry_trim(_payload->>'color'),
    'application', public.inquiry_trim(_payload->>'application'),
    'notes', public.inquiry_trim(coalesce(_payload->>'notes', '')),
    'language', public.inquiry_trim(_payload->>'language'));
  if normalized->>'role' not in ('sell','buy')
    or length(normalized->>'company') not between 1 and 200
    or length(normalized->>'contactName') not between 1 and 160
    or not public.valid_inquiry_email(mail)
    or normalized->>'country' not in ('SI','IT','HU','HR','CZ','SK','RS','AT','DE','other')
    or normalized->>'material' not in ('flakes','regrind')
    or quantity <= 0 or quantity > 1000000
    or inquiry_frequency not in ('one-off','recurring','to-confirm')
    or length(normalized->>'location') > 200
    or length(normalized->>'timing') > 200
    or length(normalized->>'color') not between 1 and 100
    or length(normalized->>'notes') > 4000
    or normalized->>'language' not in ('sl','en','it','hu','hr','cs','sk','sr','de')
    or not (
      (normalized->>'role' = 'buy' and normalized->>'application' in ('strapping','film','other')) or
      (normalized->>'role' = 'sell' and normalized->>'application' in ('bottler','preform-manufacturer','processor','other'))
    ) then
    raise exception 'Invalid inquiry' using errcode = '22023';
  end if;

  if _request_id is not null then
    fingerprint := encode(sha256(convert_to(normalized::text, 'UTF8')), 'hex');
    perform pg_advisory_xact_lock(hashtextextended('pet-request:'||_site_id||':'||_request_id::text, 0));
    select id, request_fingerprint into existing_id, existing_fingerprint
      from public.pet_inquiries where site_id = _site_id and request_id = _request_id;
    if found then
      if existing_fingerprint = fingerprint then return existing_id; end if;
      raise exception 'idempotency_conflict' using errcode = 'P0001';
    end if;
  end if;

  -- Email limits apply across the operator's markets. Acquire locks in this
  -- fixed order so concurrent calls cannot bypass either quota.
  perform pg_advisory_xact_lock(hashtextextended('pet-email:'||mail, 0));
  perform pg_advisory_xact_lock(hashtextextended('pet-intake:'||_site_id, 0));
  select count(*) into recent_total from public.pet_inquiries
    where site_id = _site_id and created_at > now() - interval '1 minute';
  select count(*) into recent_email from public.pet_inquiries
    where email = mail and created_at > now() - interval '10 minutes';
  if recent_total >= 30 or recent_email >= 3 then
    raise exception 'rate_limited: please try again later' using errcode = 'P0001';
  end if;
  insert into public.pet_inquiries
    (site_id, role, company, contact_name, email, country, material, quantity_tonnes,
     frequency, location, timing, color, application, notes, language, request_id, request_fingerprint)
  values (_site_id, normalized->>'role', normalized->>'company', normalized->>'contactName', mail,
    normalized->>'country', normalized->>'material', quantity, inquiry_frequency,
    normalized->>'location', normalized->>'timing', normalized->>'color',
    normalized->>'application', normalized->>'notes', normalized->>'language', _request_id, fingerprint)
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.submit_pet_inquiry(text, jsonb, uuid) from public;
grant execute on function public.submit_pet_inquiry(text, jsonb, uuid) to anon, authenticated;
