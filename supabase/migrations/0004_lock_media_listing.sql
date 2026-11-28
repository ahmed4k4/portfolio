-- Keep uploaded media URLs public for display, but restrict storage object listing to administrators.
drop policy if exists "admins list media" on storage.objects;
create policy "admins list media" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.is_admin());
