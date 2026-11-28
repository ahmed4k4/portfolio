-- Remove public first-admin claiming. Provision the owner manually from Supabase SQL Editor.
revoke all on function public.claim_admin() from public, anon, authenticated;
drop function if exists public.claim_admin();
