-- Correct the published portfolio description for the LMS playback protection.
-- Cloudflare R2 is the private object-storage layer; DRM is a separate playback layer.
do $$
declare
  v_summary jsonb := '{"en":"DRM-protected multi-instructor learning marketplace with Super Admin, instructor and student roles; course/lesson management, assessments, assignments, Q&A, announcements, learner notes, certificates and controlled private video playback.","ar":"منصة تعليم متعددة المدرسين بحماية DRM للفيديو وتشغيل خاص ومتحكم به، مع صلاحيات مدير النظام والمدرس والطالب وإدارة الكورسات والدروس والاختبارات والواجبات والأسئلة والإعلانات وملاحظات الطالب والشهادات."}'::jsonb;
  v_tags jsonb := '["Next.js 15","React 19","TypeScript","Supabase Auth","PostgreSQL","RLS","Cloudflare R2","Signed URLs","DRM-protected playback","Private video delivery"]'::jsonb;
  v_case jsonb := '{
    "problem":{"en":"A learning marketplace needs role-based course operations and DRM-protected video playback so paid lessons are not exposed as ordinary public media.","ar":"تحتاج منصة التعليم إلى إدارة صلاحيات دقيقة وتشغيل فيديو محمي بتقنية DRM حتى لا تكون الدروس المدفوعة ملفات عامة قابلة للوصول المباشر."},
    "solution":{"en":"Implemented course, lesson and learner workflows with DRM-protected video playback, private media delivery, signed access flows and separated public assets. Cloudflare R2 is used as private object storage; it is not described as the DRM engine.","ar":"تنفيذ مسارات الكورسات والدروس والطلاب مع تشغيل فيديو محمي بتقنية DRM وتوصيل خاص للوسائط ومسارات وصول موقعة وفصل الملفات العامة. تُستخدم Cloudflare R2 كتخزين خاص للملفات وليست هي محرك DRM."},
    "role":{"en":"Full-stack product development and security-focused implementation.","ar":"تطوير المنتج من الواجهة إلى الخلفية مع التركيز على الأمان."},
    "architecture":{"en":"Next.js 15 App Router, React 19, TypeScript, Supabase Auth/PostgreSQL, RLS, private Cloudflare R2 storage, signed upload/access URLs and DRM-protected playback flow. R2 provides storage; DRM protection is a separate playback/security layer.","ar":"Next.js 15 وReact 19 وTypeScript وSupabase Auth/PostgreSQL وسياسات RLS وتخزين Cloudflare R2 خاص وروابط رفع ووصول موقعة ومسار تشغيل فيديو محمي بـDRM. التخزين منفصل عن طبقة حماية وتشغيل الفيديو."},
    "result":{"en":"An extensible LMS with DRM-protected lesson playback, private media workflows and a payment-ready data model; payment processing remains a later phase.","ar":"منصة تعليم قابلة للتوسع بتشغيل دروس محمي بـDRM ومسارات وسائط خاصة وبنية بيانات جاهزة للتوسع في الدفع؛ معالجة المدفوعات ما زالت مرحلة لاحقة."}
  }'::jsonb;
begin
  update public.site_published p
  set content = jsonb_set(content, '{projects}', (
    select jsonb_agg(case when e->>'id' = 'secure-lms' then
      e || jsonb_build_object('summary',v_summary,'tags',v_tags,'caseStudy',v_case)
      else e end order by ordinality)
    from jsonb_array_elements(coalesce(p.content->'projects','[]'::jsonb)) with ordinality as x(e,ordinality)
  ), true), updated_at = now()
  where p.site_id = 'main';

  update public.site_drafts p
  set content = jsonb_set(content, '{projects}', (
    select jsonb_agg(case when e->>'id' = 'secure-lms' then
      e || jsonb_build_object('summary',v_summary,'tags',v_tags,'caseStudy',v_case)
      else e end order by ordinality)
    from jsonb_array_elements(coalesce(p.content->'projects','[]'::jsonb)) with ordinality as x(e,ordinality)
  ), true), updated_at = now()
  where p.site_id = 'main';
end $$;
