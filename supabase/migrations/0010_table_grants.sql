-- Fixes "permission denied for table site_drafts" in the admin Studio.
-- Newer Supabase projects no longer give the API roles access to tables you create yourself, and Row Level Security
-- only works on top of table privileges. These grants are what the existing policies already assume. Safe to re-run.
grant usage on schema public to anon, authenticated;

grant select on public.site_published to anon, authenticated;
grant insert, update, delete on public.site_published to authenticated;

grant select, insert, update, delete on public.site_drafts to authenticated;

grant select on public.site_admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
