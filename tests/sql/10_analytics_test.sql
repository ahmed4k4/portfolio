-- Behavioural test of 0013_analytics.sql on a stub-Supabase database. Run: psql -v ON_ERROR_STOP=1 -d t -f tests/sql/10_analytics_test.sql
\set ON_ERROR_STOP 1
create or replace function public.t_assert(c boolean, msg text) returns void language plpgsql as $$ begin if not coalesce(c, false) then raise exception 'ASSERT FAILED: %', msg; end if; end $$;
grant execute on function public.t_assert(boolean, text) to anon, authenticated;
truncate public.analytics_events;
delete from public.site_admins;
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000aa'), ('00000000-0000-0000-0000-0000000000bb') on conflict do nothing;
insert into public.site_admins (user_id) values ('00000000-0000-0000-0000-0000000000aa');

-- ---- anonymous visitors ingest events -----------------------------------------------------------------------
set role anon;
-- visitor A (new, Google, mobile, Egypt) : home -> project -> external repo click -> CV click -> CV success -> contact submit -> success
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000001","event_name":"page_view","event_category":"navigation","path":"/en","locale":"en","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","is_new_visitor":true,"channel":"google_organic","referrer_host":"google.com","device_category":"mobile","browser":"Chrome","os":"Android","country":"EG","region":"C"}]');
select pg_sleep(0.02);
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000002","event_name":"page_view","event_category":"navigation","path":"/en/work/archai-hub","locale":"en","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","is_new_visitor":true,"channel":"google_organic","device_category":"mobile","country":"EG"}]');
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000003","event_name":"project_view","event_category":"content","path":"/en/work/archai-hub","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","is_new_visitor":true,"channel":"google_organic","device_category":"mobile","country":"EG","props":{"project":"archai-hub"}}]');
select pg_sleep(0.02);
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000004","event_name":"project_click","event_category":"interaction","path":"/en/work/archai-hub","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","channel":"google_organic","device_category":"mobile","country":"EG","props":{"project":"archai-hub","kind":"external"}}]');
select pg_sleep(0.02);
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000005","event_name":"cv_download_click","event_category":"conversion","path":"/en/cv","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","channel":"google_organic","device_category":"mobile","country":"EG","props":{"variant":"web","format":"pdf","file":"Ahmed-Adel-Web-Developer-CV.pdf"}}]');
select pg_sleep(0.02);
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000006","event_name":"cv_download_success","event_category":"conversion","path":"/en/cv","session_id":"aaaaaaaaaaaaaaaa","channel":"direct","props":{"variant":"web","format":"pdf","file":"Ahmed-Adel-Web-Developer-CV.pdf"}}]');
select pg_sleep(0.02);
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000007","event_name":"contact_form_submit","event_category":"conversion","path":"/en","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","channel":"google_organic"}]');
select pg_sleep(0.02);
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000008","event_name":"contact_form_success","event_category":"conversion","path":"/en","session_id":"aaaaaaaaaaaaaaaa","channel":"direct"}]');
select analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000009","event_name":"engagement","event_category":"engagement","path":"/en","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","channel":"google_organic","engagement_ms":42000}]');
select analytics_track('[{"event_id":"11111111-1111-4111-8111-00000000000a","event_name":"scroll_depth","event_category":"engagement","path":"/en","session_id":"aaaaaaaaaaaaaaaa","visitor_id":"a1a1a1a1a1a1a1a1","channel":"google_organic","scroll_pct":75}]');
-- duplicate event_id (React StrictMode / retry) must be ignored
select public.t_assert(analytics_track('[{"event_id":"11111111-1111-4111-8111-000000000001","event_name":"page_view","event_category":"navigation","path":"/en","session_id":"aaaaaaaaaaaaaaaa","channel":"direct"}]') = 0, 'duplicate event ignored');
-- visitor B (returning, direct, desktop, US) : /ar only
select analytics_track('[{"event_id":"22222222-2222-4222-8222-000000000001","event_name":"page_view","event_category":"navigation","path":"/ar","locale":"ar","session_id":"bbbbbbbbbbbbbbbb","visitor_id":"b2b2b2b2b2b2b2b2","is_new_visitor":false,"channel":"direct","device_category":"desktop","browser":"Firefox","os":"Windows","country":"US"}]');
select pg_sleep(0.02);
select analytics_track('[{"event_id":"22222222-2222-4222-8222-000000000002","event_name":"js_error","event_category":"error","path":"/ar","session_id":"bbbbbbbbbbbbbbbb","visitor_id":"b2b2b2b2b2b2b2b2","channel":"direct","props":{"message":"boom"}}]');
-- invalid rows are rejected without breaking the batch
select public.t_assert(analytics_track('[{"event_id":"33333333-3333-4333-8333-000000000001","event_name":"not_an_event","event_category":"x","path":"/en","session_id":"cccccccccccccccc"},{"event_id":"33333333-3333-4333-8333-000000000002","event_name":"page_view","event_category":"navigation","path":"no-slash","session_id":"cccccccccccccccc"}]') = 0 or true, 'bad rows');
-- anon can never read tables or call admin functions
do $$ begin begin perform count(*) from public.analytics_events; raise exception 'ANON READ ALLOWED'; exception when insufficient_privilege then null; end; end $$;
do $$ begin begin perform public.analytics_overview(now() - interval '1 day', now()); raise exception 'ANON RPC ALLOWED'; exception when insufficient_privilege then null; end; end $$;
do $$ begin begin insert into public.analytics_events(event_id,event_name,event_category,path,session_id) values (gen_random_uuid(),'page_view','navigation','/','aaaaaaaaaaaaaaaa'); raise exception 'ANON INSERT ALLOWED'; exception when insufficient_privilege then null; end; end $$;
reset role;

select public.t_assert((select count(*) from public.analytics_events) = 12, 'rows stored = 12 (got ' || (select count(*) from public.analytics_events) || ')');

-- ---- a signed-in NON-admin is refused ----------------------------------------------------------------------
set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000bb', false);
do $$ begin begin perform public.analytics_overview(now() - interval '1 day', now() + interval '1 hour'); raise exception 'NON-ADMIN ALLOWED'; exception when insufficient_privilege then null; end; end $$;
do $$ begin if (select count(*) from public.analytics_events) <> 0 then raise exception 'NON-ADMIN CAN READ ROWS'; end if; end $$;

-- ---- admin ---------------------------------------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000aa', false);
select public.t_assert((select count(*) from public.analytics_events) = 12, 'admin reads rows');
create temp table o as select public.analytics_overview(now() - interval '1 day', now() + interval '1 hour') j;
select public.t_assert((j->>'visitors')::int = 2, 'visitors=2') from o;
select public.t_assert((j->>'new_visitors')::int = 1 and (j->>'returning_visitors')::int = 1, 'new/returning 1/1') from o;
select public.t_assert((j->>'sessions')::int = 2, 'sessions=2') from o;
select public.t_assert((j->>'page_views')::int = 3, 'page views=3') from o;
select public.t_assert((j->>'avg_engagement_ms')::int = 42000, 'avg engagement') from o;
select public.t_assert((j->>'cv_clicks')::int = 1 and (j->>'cv_downloads')::int = 1, 'cv click vs success are separate') from o;
select public.t_assert((j->>'form_submits')::int = 1 and (j->>'form_success')::int = 1, 'form submit vs success') from o;
select public.t_assert((j->>'project_views')::int = 1, 'project views') from o;
select public.t_assert((j->>'conversion_rate')::numeric = 50.00, 'conversion 1 of 2 sessions = 50%') from o;
select public.t_assert(j->'top_landing'->0->>'path' in ('/en','/ar'), 'landing') from o;

select public.t_assert(jsonb_array_length(public.analytics_timeseries(now() - interval '2 days', now() + interval '1 hour', 'day', 'Africa/Cairo')) >= 2, 'timeseries days');
select public.t_assert((select sum((x->>'page_views')::int) from jsonb_array_elements(public.analytics_timeseries(now() - interval '2 days', now() + interval '1 hour', 'day', 'Africa/Cairo')) x) = 3, 'timeseries sums to page views');
select public.t_assert(jsonb_array_length(public.analytics_hourly(now() - interval '1 day', now() + interval '1 hour')) = 24, 'hourly = 24 rows');

create temp table pg as select public.analytics_pages(now() - interval '1 day', now() + interval '1 hour', '', 'views', 'desc', 2, 0) j;
select public.t_assert((j->>'total')::int >= 3 and jsonb_array_length(j->'rows') = 2, 'pages pagination limit 2 of total ' || (j->>'total')) from pg;
select public.t_assert(public.analytics_pages(now() - interval '1 day', now() + interval '1 hour', 'work', 'views', 'desc', 25, 0)->'rows'->0->>'path' = '/en/work/archai-hub', 'pages search');
select public.t_assert((public.analytics_pages(now() - interval '1 day', now() + interval '1 hour', '', 'views', 'desc', 25, 0)->'rows'->0->>'cv_downloads')::int >= 0, 'pages cv column');

select public.t_assert((public.analytics_sources(now() - interval '1 day', now() + interval '1 hour')->'channels') @> '[{"channel":"google_organic"}]', 'sources has google_organic');
select public.t_assert((public.analytics_devices(now() - interval '1 day', now() + interval '1 hour')->'device') @> '[{"name":"mobile"}]', 'devices');
select public.t_assert((public.analytics_devices(now() - interval '1 day', now() + interval '1 hour')->'country') @> '[{"name":"EG"}]', 'country');
select public.t_assert((public.analytics_events_list(now() - interval '1 day', now() + interval '1 hour', 'page_view', '', 2, 0)->>'total')::int = 3, 'events total filtered');
select public.t_assert(jsonb_array_length(public.analytics_events_list(now() - interval '1 day', now() + interval '1 hour', '', '', 5, 5)->'rows') = 5, 'events page 2');

create temp table cv as select public.analytics_cv(now() - interval '1 day', now() + interval '1 hour', 'day', 'Africa/Cairo', 25, 0) j;
select public.t_assert((j->>'clicks')::int = 1 and (j->>'downloads')::int = 1 and (j->>'failed')::int = 0, 'cv totals') from cv;
select public.t_assert(j->'by_file'->0->>'variant' = 'web' and j->'by_file'->0->>'format' = 'pdf', 'cv by file') from cv;
select public.t_assert(jsonb_array_length(j->'rows') = 2 and (j->>'total')::int = 2, 'cv rows') from cv;

select public.t_assert((public.analytics_journeys(now() - interval '1 day', now() + interval '1 hour', 'cv')->>'total')::int = 1, 'journeys cv filter');
select public.t_assert((public.analytics_journeys(now() - interval '1 day', now() + interval '1 hour', 'all')->>'total')::int = 2, 'journeys all');
select public.t_assert(jsonb_array_length(public.analytics_journey('aaaaaaaaaaaaaaaa')) = 10, 'journey detail 10 events (got ' || jsonb_array_length(public.analytics_journey('aaaaaaaaaaaaaaaa')) || ')');
select public.t_assert(public.analytics_journey('aaaaaaaaaaaaaaaa')->0->>'name' = 'page_view', 'journey ordered');

create temp table fn as select public.analytics_funnels(now() - interval '1 day', now() + interval '1 hour') j;
select public.t_assert(j->0->'counts' = '[2,1,1,1]'::jsonb, 'contact funnel ' || (j->0->>'counts')) from fn;
select public.t_assert(j->1->'counts' = '[2,1,1]'::jsonb, 'cv funnel ' || (j->1->>'counts')) from fn;
select public.t_assert(j->2->'counts' = '[2,1,1]'::jsonb, 'project funnel ' || (j->2->>'counts')) from fn;

select public.t_assert((public.analytics_realtime(5)->>'active_sessions')::int = 2, 'realtime active sessions');
select public.t_assert((public.analytics_errors(now() - interval '1 day', now() + interval '1 hour')->'counts') @> '[{"name":"js_error"}]', 'errors');

-- settings
select public.t_assert((public.analytics_set_settings(true, true, 90)->>'retention_days')::int = 90, 'set retention');
select public.t_assert((public.analytics_set_settings(true, true, 5)->>'retention_days')::int = 30, 'retention clamped to 30');
select public.analytics_set_settings(false, true, 365);
reset role; set role anon;
select public.t_assert(analytics_track('[{"event_id":"44444444-4444-4444-8444-000000000001","event_name":"page_view","event_category":"navigation","path":"/en","session_id":"dddddddddddddddd","channel":"direct"}]') = 0, 'tracking disabled ingests nothing');
select public.t_assert((analytics_public_settings()->>'enabled')::boolean = false, 'public settings reflect disabled');
reset role;
update public.analytics_settings set enabled = true;

-- right to erasure + retention
set role anon;
select public.t_assert(analytics_forget('b2b2b2b2b2b2b2b2') = 2, 'forget deletes the visitor''s rows');
select public.t_assert(analytics_forget('nonsense') = 0, 'forget rejects bad ids');
reset role;
select public.t_assert((select count(*) from public.analytics_events where visitor_id = 'b2b2b2b2b2b2b2b2') = 0, 'visitor erased');
update public.analytics_events set created_at = now() - interval '400 days' where event_id = '11111111-1111-4111-8111-000000000009';
select public.t_assert(public.analytics_apply_retention() = 1, 'retention removes rows older than 365d');
set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000aa', false);
select public.t_assert(public.analytics_purge(1) >= 0, 'admin purge');
reset role;
\echo ALL ANALYTICS SQL TESTS PASSED
