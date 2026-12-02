-- Sets the Facebook URL in the published and draft content (keeps every other link as it is). Safe to re-run.
do $$
declare t text;
begin
  foreach t in array array['site_published', 'site_drafts'] loop
    execute format($f$
      update public.%I set content = jsonb_set(content, '{links}', (
        select coalesce(jsonb_agg(case when l->>'label' = 'Facebook' then jsonb_set(l, '{url}', '"https://www.facebook.com/share/1DiTARnjEu/"') else l end), '[]'::jsonb)
        from jsonb_array_elements(content->'links') l))
      where site_id = 'main' and exists (select 1 from jsonb_array_elements(content->'links') l where l->>'label' = 'Facebook')
    $f$, t);
  end loop;
end $$;
