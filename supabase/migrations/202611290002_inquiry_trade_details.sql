-- Preserve existing monthly inquiries while supporting one-off PET lots.
alter table public.pet_inquiries rename column monthly_tonnes to quantity_tonnes;
alter table public.pet_inquiries
  add column frequency text not null default 'recurring'
    check (frequency in ('one-off', 'recurring', 'to-confirm')),
  add column location text not null default '' check (length(location) <= 200),
  add column timing text not null default '' check (length(timing) <= 200);

create or replace function public.submit_pet_inquiry(_site_id text, _payload jsonb)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
  new_id uuid;
  mail text;
  quantity numeric;
  inquiry_frequency text;
  recent_total integer;
  recent_email integer;
begin
  if jsonb_typeof(_payload) is distinct from 'object' then
    raise exception 'Invalid inquiry' using errcode = '22023';
  end if;
  if not exists (select 1 from public.sites where id = _site_id) then
    raise exception 'Unknown site' using errcode = '22023';
  end if;
  -- Only PET flakes and ground preforms are traded. Keep the table's legacy
  -- material constraint intact so historical intact-preform records survive,
  -- while rejecting new public requests through the RPC as well as the API.
  if coalesce(trim(_payload->>'material'), '') not in ('flakes', 'regrind') then
    raise exception 'Unsupported material' using errcode = '22023';
  end if;
  -- Presence matters: an invalid canonical quantity must not fall back to a
  -- different legacy amount. Legacy requests remain recurring by default.
  if _payload ? 'quantityTonnes' then
    quantity := (_payload->>'quantityTonnes')::numeric;
    inquiry_frequency := 'to-confirm';
  else
    quantity := (_payload->>'monthlyTonnes')::numeric;
    inquiry_frequency := 'recurring';
  end if;
  if _payload ? 'frequency' then
    inquiry_frequency := trim(_payload->>'frequency');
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
     quantity_tonnes, frequency, location, timing, color, application, notes, language)
  values
    (_site_id, trim(_payload->>'role'), trim(_payload->>'company'),
     trim(_payload->>'contactName'), mail, trim(_payload->>'country'),
     trim(_payload->>'material'), quantity, inquiry_frequency,
     trim(coalesce(_payload->>'location', '')), trim(coalesce(_payload->>'timing', '')),
     trim(_payload->>'color'), trim(_payload->>'application'),
     trim(coalesce(_payload->>'notes', '')), trim(_payload->>'language'))
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.submit_pet_inquiry(text, jsonb) from public;
grant execute on function public.submit_pet_inquiry(text, jsonb) to anon, authenticated;
