-- Portfolio platform: content, admins, media. Run once in Supabase > SQL Editor.
create table if not exists public.site_admins (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create table if not exists public.site_drafts (site_id text primary key, content jsonb not null, updated_at timestamptz not null default now());
create table if not exists public.site_published (site_id text primary key, content jsonb not null, updated_at timestamptz not null default now());
alter table public.site_admins enable row level security;
alter table public.site_drafts enable row level security;
alter table public.site_published enable row level security;

create or replace function public.is_admin() returns boolean language sql security definer stable set search_path = public as
$$ select exists (select 1 from public.site_admins where user_id = auth.uid()) $$;

-- First signed-in user to call this becomes the (only) admin. Later calls return false.
create or replace function public.claim_admin() returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from public.site_admins) then return false; end if;
  insert into public.site_admins(user_id) values (auth.uid());
  return true;
end $$;
revoke all on function public.claim_admin() from public, anon;
grant execute on function public.claim_admin() to authenticated;

drop policy if exists "admin reads self" on public.site_admins;
create policy "admin reads self" on public.site_admins for select to authenticated using (user_id = auth.uid());
drop policy if exists "public reads published" on public.site_published;
create policy "public reads published" on public.site_published for select to anon, authenticated using (true);
drop policy if exists "admins write published" on public.site_published;
create policy "admins write published" on public.site_published for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins all drafts" on public.site_drafts;
create policy "admins all drafts" on public.site_drafts for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640, array['image/webp','image/png','image/jpeg','image/avif','application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 15728640;
drop policy if exists "admins insert media" on storage.objects;
create policy "admins insert media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admins update media" on storage.objects;
create policy "admins update media" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admins list media" on storage.objects;
create policy "admins list media" on storage.objects for select to authenticated using (bucket_id = 'media');
