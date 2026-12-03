-- Supabase probes INSERT permission before reading multipart bytes. That probe
-- supplies contentLength (or no metadata), while the final row supplies size.
-- Validate exact metadata whenever available; final confirmation also checks it.
create or replace function private.pet_attachment_upload_allowed(_path text, _metadata jsonb)
returns boolean language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select exists (
    select 1 from public.pet_inquiry_attachments a join public.pet_inquiry_uploads u using (inquiry_id)
    where a.object_path = _path and a.uploaded_at is null and u.created_at > now() - interval '24 hours'
      and (_metadata is null or (
        _metadata->>'mimetype' = a.media_type
        and coalesce((_metadata->>'size')::numeric, (_metadata->>'contentLength')::numeric, a.size_bytes) = a.size_bytes
      ))
  )
$$;
