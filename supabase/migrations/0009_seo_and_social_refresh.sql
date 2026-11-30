-- Shorter search-result title/description and a Facebook entry in the published content.
-- Targeted update: it only touches seo.title, seo.description and adds Facebook if it is missing,
-- so nothing else you edited in the admin Studio is overwritten. Safe to re-run.
-- After running: Admin Studio -> Links -> Facebook -> paste your profile URL -> Save & publish.
do $$
declare t text;
begin
  foreach t in array array['site_published', 'site_drafts'] loop
    execute format($f$
      update public.%I set content =
        jsonb_set(jsonb_set(
          case when exists (select 1 from jsonb_array_elements(content->'links') l where l->>'label' = 'Facebook')
               then content
               else jsonb_set(content, '{links}', (content->'links') || '[{"label":"Facebook","url":"","group":"personal"}]'::jsonb) end,
          '{seo,title}', '{"en":"Ahmed Adel (Ahmed4k4) | Full-Stack Web & Embedded Systems Engineer","ar":"أحمد عادل (Ahmed4k4) | مهندس ويب متكامل وأنظمة مدمجة"}'::jsonb),
          '{seo,description}', '{"en":"Ahmed Adel (Ahmed4k4), Cairo: full-stack web developer and embedded systems engineer. Next.js platforms, C/C++ firmware, ESP32, IoT and robotics.","ar":"أحمد عادل (Ahmed4k4) من القاهرة: مطور ويب متكامل ومهندس أنظمة مدمجة. منصات Next.js وبرمجة C/C++ وESP32 وإنترنت الأشياء والروبوتات."}'::jsonb)
      where site_id = 'main'
    $f$, t);
  end loop;
end $$;
