-- Explicit grants are required because provider default privileges can grant anon access.
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;
revoke execute on function public.touch_pet_inquiry() from public, anon, authenticated;
