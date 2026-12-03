-- Uploads use an inquiry's unguessable idempotency key as a capability. Anonymous
-- visitors can reserve only their own seller offer, never list/read/replace files.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create table public.pet_inquiry_uploads (
  inquiry_id uuid primary key references public.pet_inquiries(id) on delete cascade,
  manifest jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.pet_inquiry_uploads enable row level security;
revoke all on public.pet_inquiry_uploads from anon, authenticated;

create table public.pet_inquiry_attachments (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.pet_inquiries(id) on delete cascade,
  position integer not null check (position between 0 and 4),
  kind text not null check (kind in ('material','tds')),
  file_name text not null check (length(file_name) between 1 and 200),
  media_type text not null check (media_type in ('image/jpeg','image/png','image/webp','application/pdf')),
  size_bytes integer not null check (size_bytes between 1 and 5242880),
  object_path text not null unique,
  uploaded_at timestamptz,
  unique(inquiry_id, position)
);
alter table public.pet_inquiry_attachments enable row level security;
revoke all on public.pet_inquiry_attachments from anon, authenticated;
grant select on public.pet_inquiry_attachments to authenticated;
create policy "Operators read inquiry attachments" on public.pet_inquiry_attachments for select to authenticated
  using (public.has_role((select auth.uid()), 'admin'));

create function public.reserve_pet_attachments(_inquiry_id uuid, _request_id uuid, _files jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  original jsonb;
  item jsonb;
  index integer := 0;
  photo_count integer := 0;
  tds_count integer := 0;
  total_bytes bigint := 0;
  byte_count integer;
begin
  -- The existing public intake RPC validates the offer and enforces quotas.
  -- A receipt UUID alone is insufficient to obtain upload access.
  perform 1 from public.pet_inquiries where id = _inquiry_id and request_id = _request_id
    and role = 'sell' and created_at > now() - interval '24 hours' for update;
  if not found then raise exception 'Invalid upload capability' using errcode = '22023'; end if;
  if jsonb_typeof(_files) is distinct from 'array' or octet_length(_files::text) > 16384 then
    raise exception 'Invalid attachments' using errcode = '22023';
  end if;
  if jsonb_array_length(_files) not between 1 and 5 then raise exception 'Invalid attachments' using errcode = '22023'; end if;
  for item in select value from jsonb_array_elements(_files) loop
    if jsonb_typeof(item) is distinct from 'object'
      or jsonb_typeof(item->'kind') is distinct from 'string' or item->>'kind' not in ('material','tds')
      or jsonb_typeof(item->'name') is distinct from 'string' or length(item->>'name') not between 1 and 200
      or item->>'name' ~ '[[:cntrl:]]'
      or jsonb_typeof(item->'type') is distinct from 'string'
      or not (item->>'type' in ('image/jpeg','image/png','image/webp') or (item->>'kind' = 'tds' and item->>'type' = 'application/pdf'))
      or jsonb_typeof(item->'sha256') is distinct from 'string' or item->>'sha256' !~ '^[a-f0-9]{64}$'
      or jsonb_typeof(item->'size') is distinct from 'number' or (item->>'size')::numeric not between 1 and 5242880
      or (item->>'size')::numeric <> trunc((item->>'size')::numeric) then
      raise exception 'Invalid attachments' using errcode = '22023';
    end if;
    byte_count := (item->>'size')::integer;
    total_bytes := total_bytes + byte_count;
    if item->>'kind' = 'material' then photo_count := photo_count + 1; else tds_count := tds_count + 1; end if;
  end loop;
  if photo_count > 4 or tds_count > 1 or total_bytes > 20971520 then raise exception 'Invalid attachments' using errcode = '22023'; end if;
  select manifest into original from public.pet_inquiry_uploads where inquiry_id = _inquiry_id;
  if found then
    if original <> _files then raise exception 'Attachment manifest conflict' using errcode = '22023'; end if;
  else
    insert into public.pet_inquiry_uploads(inquiry_id, manifest) values (_inquiry_id, _files);
    for item in select value from jsonb_array_elements(_files) loop
      insert into public.pet_inquiry_attachments(inquiry_id, position, kind, file_name, media_type, size_bytes, object_path)
        values (_inquiry_id, index, item->>'kind', item->>'name', item->>'type', (item->>'size')::integer,
          _inquiry_id::text || '/' || gen_random_uuid()::text || case item->>'type' when 'image/jpeg' then '.jpg' when 'image/png' then '.png' when 'image/webp' then '.webp' else '.pdf' end);
      index := index + 1;
    end loop;
  end if;
  return (select jsonb_agg(to_jsonb(a) order by position) from public.pet_inquiry_attachments a where inquiry_id = _inquiry_id);
end;
$$;
revoke all on function public.reserve_pet_attachments(uuid, uuid, jsonb) from public;
grant execute on function public.reserve_pet_attachments(uuid, uuid, jsonb) to anon, authenticated;

-- Bucket configuration and object policies are only installed where the managed
-- Supabase Storage schema exists (local workflow tests stub it explicitly).
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
      values ('pet-inquiry-attachments', 'pet-inquiry-attachments', false, 5242880,
        array['image/jpeg','image/png','image/webp','application/pdf']);
  end if;
end $$;

create function private.pet_attachment_upload_allowed(_path text, _metadata jsonb)
returns boolean language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select exists (
    select 1 from public.pet_inquiry_attachments a join public.pet_inquiry_uploads u using (inquiry_id)
    where a.object_path = _path and a.uploaded_at is null and u.created_at > now() - interval '24 hours'
      and _metadata->>'mimetype' = a.media_type and (_metadata->>'size')::numeric = a.size_bytes
  )
$$;
revoke all on function private.pet_attachment_upload_allowed(text, jsonb) from public;
grant execute on function private.pet_attachment_upload_allowed(text, jsonb) to anon, authenticated;
do $$ begin
  if to_regclass('storage.objects') is not null then
    create policy "Reserved PET attachment uploads" on storage.objects for insert to anon, authenticated
      with check (bucket_id = 'pet-inquiry-attachments' and private.pet_attachment_upload_allowed(name, metadata));
    create policy "Operators download PET attachments" on storage.objects for select to authenticated
      using (bucket_id = 'pet-inquiry-attachments' and public.has_role((select auth.uid()), 'admin'));
  end if;
end $$;

create function public.confirm_pet_attachments(_inquiry_id uuid, _request_id uuid)
returns boolean language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
  perform 1 from public.pet_inquiries where id = _inquiry_id and request_id = _request_id
    and role = 'sell' and created_at > now() - interval '24 hours' for update;
  if not found then raise exception 'Invalid upload capability' using errcode = '22023'; end if;
  if not exists (select 1 from public.pet_inquiry_attachments where inquiry_id = _inquiry_id) then return false; end if;
  if exists (
    select 1 from public.pet_inquiry_attachments a where a.inquiry_id = _inquiry_id and not exists (
      select 1 from storage.objects o where o.bucket_id = 'pet-inquiry-attachments' and o.name = a.object_path
        and o.metadata->>'mimetype' = a.media_type and (o.metadata->>'size')::numeric = a.size_bytes
    )
  ) then return false; end if;
  update public.pet_inquiry_attachments set uploaded_at = coalesce(uploaded_at, now()) where inquiry_id = _inquiry_id;
  return true;
end;
$$;
revoke all on function public.confirm_pet_attachments(uuid, uuid) from public;
grant execute on function public.confirm_pet_attachments(uuid, uuid) to anon, authenticated;
