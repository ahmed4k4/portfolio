-- Privacy-first first-party analytics.
--   * No IP addresses, no user-agent strings, no fingerprinting, no cookies, no form content are stored.
--   * Visitors are a random id generated in the browser (localStorage); sessions are random and expire after 30 minutes idle.
--   * Browsers can never read or write the tables: events go in through analytics_track() (called by /api/collect),
--     administrators read aggregated data through the analytics_* functions, which all check public.is_admin().
-- Safe to re-run. Requires migration 0001 (public.is_admin). Back up first if you want a rollback point:
--   (nothing existing is altered; rollback = drop table public.analytics_events, public.analytics_settings cascade and the analytics_* functions)

create table if not exists public.analytics_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default true,
  respect_dnt boolean not null default true,
  retention_days int not null default 365 check (retention_days between 30 and 1825),
  updated_at timestamptz not null default now()
);
insert into public.analytics_settings (id) values (1) on conflict (id) do nothing;
alter table public.analytics_settings enable row level security;
revoke all on public.analytics_settings from anon, authenticated;

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  event_id uuid not null,
  created_at timestamptz not null default now(),           -- stored in UTC; reports convert to Africa/Cairo
  event_name text not null,
  event_category text not null,
  path text not null,
  locale text,
  session_id text,
  visitor_id text,
  is_new_visitor boolean not null default false,
  channel text not null default 'direct',
  referrer_host text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  device_category text,
  browser text,
  os text,
  country text,                                            -- approximate, from the CDN edge header; never GPS
  region text,
  engagement_ms integer,
  scroll_pct smallint,
  props jsonb not null default '{}'::jsonb,
  constraint analytics_event_id_key unique (event_id),
  constraint analytics_name_chk check (event_name in ('page_view','session_start','project_view','project_click','nav_click','cta_click','language_switch','contact_click','email_click','linkedin_click','github_click','social_click','outbound_click','cv_download_click','cv_download_success','cv_download_failed','scroll_depth','engagement','section_view','contact_form_submit','contact_form_success','contact_form_error','js_error','api_failure')),
  constraint analytics_path_chk check (path like '/%' and char_length(path) <= 200),
  constraint analytics_locale_chk check (locale is null or locale in ('en','ar')),
  constraint analytics_session_chk check (session_id is null or session_id ~ '^[a-f0-9]{16,48}$'),
  constraint analytics_visitor_chk check (visitor_id is null or visitor_id ~ '^[a-f0-9]{16,48}$'),
  constraint analytics_channel_chk check (channel in ('direct','google_organic','other_search','linkedin','github','social','referral','campaign','ai_assistant')),
  constraint analytics_country_chk check (country is null or country ~ '^[A-Z]{2}$'),
  constraint analytics_engagement_chk check (engagement_ms is null or engagement_ms between 0 and 1800000),
  constraint analytics_scroll_chk check (scroll_pct is null or scroll_pct between 0 and 100),
  constraint analytics_props_chk check (jsonb_typeof(props) = 'object' and pg_column_size(props) <= 2048)
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_name_created_idx on public.analytics_events (event_name, created_at desc);
create index if not exists analytics_events_session_idx on public.analytics_events (session_id, created_at);
create index if not exists analytics_events_path_idx on public.analytics_events (path, created_at desc);
create index if not exists analytics_events_visitor_idx on public.analytics_events (visitor_id) where visitor_id is not null;

alter table public.analytics_events enable row level security;
revoke all on public.analytics_events from anon, authenticated;
drop policy if exists "admins read analytics" on public.analytics_events;
create policy "admins read analytics" on public.analytics_events for select to authenticated using (public.is_admin());
grant select on public.analytics_events to authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.analytics_assert_admin() returns void language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
end $$;
revoke all on function public.analytics_assert_admin() from public, anon, authenticated;

-- Public: the collect endpoint asks whether tracking is on and whether Do-Not-Track must be honoured.
create or replace function public.analytics_public_settings() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('enabled', enabled, 'respect_dnt', respect_dnt) from public.analytics_settings where id = 1
$$;
revoke all on function public.analytics_public_settings() from public;
grant execute on function public.analytics_public_settings() to anon, authenticated;

-- Public: ingest a validated batch (the API route validates; constraints and filters here are a second line of defence).
create or replace function public.analytics_track(p jsonb) returns integer language plpgsql security definer set search_path = public as $$
declare n integer := 0; on_ boolean;
begin
  select enabled into on_ from public.analytics_settings where id = 1;
  if not coalesce(on_, true) then return 0; end if;
  if jsonb_typeof(p) <> 'array' or jsonb_array_length(p) = 0 or jsonb_array_length(p) > 25 then return 0; end if;
  insert into public.analytics_events (event_id, event_name, event_category, path, locale, session_id, visitor_id, is_new_visitor, channel, referrer_host,
    utm_source, utm_medium, utm_campaign, device_category, browser, os, country, region, engagement_ms, scroll_pct, props)
  select x.event_id, x.event_name, x.event_category, x.path, x.locale, x.session_id, x.visitor_id, coalesce(x.is_new_visitor, false), coalesce(x.channel, 'direct'), x.referrer_host,
    x.utm_source, x.utm_medium, x.utm_campaign, x.device_category, x.browser, x.os, x.country, x.region, x.engagement_ms, x.scroll_pct, coalesce(x.props, '{}'::jsonb)
  from jsonb_to_recordset(p) as x(event_id uuid, event_name text, event_category text, path text, locale text, session_id text, visitor_id text, is_new_visitor boolean,
    channel text, referrer_host text, utm_source text, utm_medium text, utm_campaign text, device_category text, browser text, os text, country text, region text,
    engagement_ms integer, scroll_pct smallint, props jsonb)
  where x.event_id is not null and x.path like '/%' and char_length(x.path) <= 200
    and (x.session_id is null or x.session_id ~ '^[a-f0-9]{16,48}$')
    and (x.session_id is null or (select count(*) from public.analytics_events e where e.session_id = x.session_id and e.created_at > now() - interval '10 minutes') < 400)
  on conflict (event_id) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.analytics_track(jsonb) from public;
grant execute on function public.analytics_track(jsonb) to anon, authenticated;

-- Public: "delete my data". Whoever holds the random visitor id (only their own browser does) can erase its events.
create or replace function public.analytics_forget(p_visitor text) returns integer language plpgsql security definer set search_path = public as $$
declare n integer := 0;
begin
  if p_visitor is null or p_visitor !~ '^[a-f0-9]{16,48}$' then return 0; end if;
  delete from public.analytics_events where visitor_id = p_visitor;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.analytics_forget(text) from public;
grant execute on function public.analytics_forget(text) to anon, authenticated;

-- Retention. analytics_apply_retention() is meant for pg_cron / the SQL editor; admins also have analytics_purge() in the Studio.
create or replace function public.analytics_apply_retention() returns integer language plpgsql security definer set search_path = public as $$
declare n integer := 0; d integer;
begin
  select retention_days into d from public.analytics_settings where id = 1;
  delete from public.analytics_events where created_at < now() - make_interval(days => coalesce(d, 365));
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.analytics_apply_retention() from public, anon, authenticated;
-- Optional daily schedule (Supabase: Database -> Extensions -> pg_cron), run once in the SQL editor:
--   select cron.schedule('analytics-retention', '17 3 * * *', $$select public.analytics_apply_retention()$$);

-- ---------------------------------------------------------------------------------------------------------------------
-- Admin settings
create or replace function public.analytics_get_settings() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public.analytics_assert_admin();
  select jsonb_build_object('enabled', enabled, 'respect_dnt', respect_dnt, 'retention_days', retention_days, 'updated_at', updated_at,
    'events', (select count(*) from public.analytics_events), 'oldest', (select min(created_at) from public.analytics_events)) into r from public.analytics_settings where id = 1;
  return r;
end $$;

create or replace function public.analytics_set_settings(p_enabled boolean, p_respect_dnt boolean, p_retention_days integer) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.analytics_assert_admin();
  update public.analytics_settings set enabled = p_enabled, respect_dnt = p_respect_dnt, retention_days = least(1825, greatest(30, p_retention_days)), updated_at = now() where id = 1;
  return public.analytics_get_settings();
end $$;

create or replace function public.analytics_purge(p_days integer) returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  perform public.analytics_assert_admin();
  if p_days is null or p_days < 1 then raise exception 'invalid days'; end if;
  delete from public.analytics_events where created_at < now() - make_interval(days => p_days);
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------------------------------------------------------------
-- Overview KPIs. Definitions (also shown in the Studio):
--   visitor = distinct random browser id; session = distinct session id (30 min idle timeout); page view = page_view event;
--   new visitor = browser id created during a session inside the period; engagement = visible, active time reported per page view;
--   interactions = clicks on navigation, CTAs, projects, contact, social/outbound links and CV buttons;
--   conversion rate = sessions with a confirmed CV download, a contact-form success, an e-mail click or a contact click / all sessions.
create or replace function public.analytics_overview(p_from timestamptz, p_to timestamptz) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public.analytics_assert_admin();
  with ev as (select * from public.analytics_events where created_at >= p_from and created_at < p_to),
  ses as (
    select session_id,
      sum(engagement_ms) filter (where event_name = 'engagement') as eng,
      bool_or(event_name in ('cv_download_success','contact_form_success','email_click','contact_click')) as conv
    from ev where session_id is not null group by session_id),
  vis as (select visitor_id, bool_or(is_new_visitor) as nv from ev where visitor_id is not null group by visitor_id),
  first_pv as (select distinct on (session_id) session_id, path from ev where event_name = 'page_view' and session_id is not null order by session_id, created_at asc),
  last_pv as (select distinct on (session_id) session_id, path from ev where event_name = 'page_view' and session_id is not null order by session_id, created_at desc)
  select jsonb_build_object(
    'visitors', (select count(*) from vis),
    'new_visitors', (select count(*) from vis where nv),
    'returning_visitors', (select count(*) from vis where not nv),
    'sessions', (select count(*) from ses),
    'page_views', (select count(*) from ev where event_name = 'page_view'),
    'avg_engagement_ms', (select coalesce(round(avg(eng)), 0)::bigint from ses where eng is not null),
    'interactions', (select count(*) from ev where event_name in ('project_click','nav_click','cta_click','language_switch','contact_click','email_click','linkedin_click','github_click','social_click','outbound_click','cv_download_click')),
    'cv_clicks', (select count(*) from ev where event_name = 'cv_download_click'),
    'cv_downloads', (select count(*) from ev where event_name = 'cv_download_success'),
    'contact_clicks', (select count(*) from ev where event_name in ('contact_click','email_click')),
    'email_clicks', (select count(*) from ev where event_name = 'email_click'),
    'form_submits', (select count(*) from ev where event_name = 'contact_form_submit'),
    'form_success', (select count(*) from ev where event_name = 'contact_form_success'),
    'project_views', (select count(*) from ev where event_name = 'project_view'),
    'outbound_clicks', (select count(*) from ev where event_name in ('linkedin_click','github_click','social_click','outbound_click')),
    'converted_sessions', (select count(*) from ses where conv),
    'conversion_rate', (select case when count(*) = 0 then 0 else round(100.0 * count(*) filter (where conv) / count(*), 2) end from ses),
    'top_landing', (select coalesce(jsonb_agg(t), '[]') from (select path, count(*) as sessions from first_pv group by path order by count(*) desc, path limit 5) t),
    'top_exit', (select coalesce(jsonb_agg(t), '[]') from (select path, count(*) as sessions from last_pv group by path order by count(*) desc, path limit 5) t)
  ) into r;
  return r;
end $$;

-- Time series. p_bucket: hour | day | week | month, bucketed in p_tz (default Africa/Cairo); empty buckets are filled with zeros.
create or replace function public.analytics_timeseries(p_from timestamptz, p_to timestamptz, p_bucket text default 'day', p_tz text default 'Africa/Cairo') returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public.analytics_assert_admin();
  if p_bucket not in ('hour','day','week','month') then raise exception 'invalid bucket'; end if;
  with b as (
    select generate_series(date_trunc(p_bucket, p_from at time zone p_tz), date_trunc(p_bucket, (p_to - interval '1 second') at time zone p_tz), ('1 ' || p_bucket)::interval) as bucket),
  a as (
    select date_trunc(p_bucket, created_at at time zone p_tz) as bucket,
      count(distinct visitor_id) filter (where event_name = 'page_view') as visitors,
      count(distinct session_id) as sessions,
      count(*) filter (where event_name = 'page_view') as page_views,
      count(*) filter (where event_name = 'cv_download_success') as cv_downloads,
      count(*) filter (where event_name in ('contact_click','email_click','contact_form_success')) as contacts
    from public.analytics_events where created_at >= p_from and created_at < p_to group by 1)
  select coalesce(jsonb_agg(jsonb_build_object('bucket', to_char(b.bucket, 'YYYY-MM-DD"T"HH24:MI'), 'visitors', coalesce(a.visitors, 0), 'sessions', coalesce(a.sessions, 0),
    'page_views', coalesce(a.page_views, 0), 'cv_downloads', coalesce(a.cv_downloads, 0), 'contacts', coalesce(a.contacts, 0)) order by b.bucket), '[]') into r
  from b left join a using (bucket);
  return r;
end $$;

-- Hour-of-day distribution (0-23) in p_tz.
create or replace function public.analytics_hourly(p_from timestamptz, p_to timestamptz, p_tz text default 'Africa/Cairo') returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public.analytics_assert_admin();
  with a as (
    select extract(hour from created_at at time zone p_tz)::int as h, count(*) filter (where event_name = 'page_view') as page_views, count(distinct session_id) as sessions
    from public.analytics_events where created_at >= p_from and created_at < p_to group by 1)
  select jsonb_agg(jsonb_build_object('hour', g, 'page_views', coalesce(a.page_views, 0), 'sessions', coalesce(a.sessions, 0)) order by g) into r
  from generate_series(0, 23) g left join a on a.h = g;
  return r;
end $$;

-- Page report (server-side search, sort and pagination).
create or replace function public.analytics_pages(p_from timestamptz, p_to timestamptz, p_search text default '', p_sort text default 'views', p_dir text default 'desc', p_limit integer default 25, p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb; lim integer := least(greatest(coalesce(p_limit, 25), 1), 200); off integer := greatest(coalesce(p_offset, 0), 0);
begin
  perform public.analytics_assert_admin();
  with ev as (select * from public.analytics_events where created_at >= p_from and created_at < p_to and (coalesce(p_search, '') = '' or path ilike '%' || replace(replace(p_search, '%', ''), '_', '') || '%')),
  maxscroll as (select path, session_id, max(scroll_pct) as m from ev where event_name = 'scroll_depth' and session_id is not null group by path, session_id),
  scroll as (select path, round(avg(m))::int as avg_scroll from maxscroll group by path),
  fp as (select distinct on (session_id) session_id, path from ev where event_name = 'page_view' and session_id is not null order by session_id, created_at asc),
  lp as (select distinct on (session_id) session_id, path from ev where event_name = 'page_view' and session_id is not null order by session_id, created_at desc),
  ent as (select path, count(*) as n from fp group by path),
  ext as (select path, count(*) as n from lp group by path),
  agg as (
    select ev.path,
      count(*) filter (where event_name = 'page_view') as views,
      count(distinct visitor_id) filter (where event_name = 'page_view') as visitors,
      count(distinct session_id) filter (where event_name = 'page_view') as sessions,
      coalesce(round(sum(engagement_ms) filter (where event_name = 'engagement')::numeric / nullif(count(*) filter (where event_name = 'page_view'), 0)), 0)::bigint as avg_engagement_ms,
      count(*) filter (where event_name in ('project_click','nav_click','cta_click','language_switch','contact_click','email_click','cv_download_click')) as clicks,
      count(*) filter (where event_name = 'cta_click') as cta,
      count(*) filter (where event_name in ('linkedin_click','github_click','social_click','outbound_click')) as outbound,
      count(*) filter (where event_name = 'cv_download_success') as cv_downloads,
      count(*) filter (where event_name in ('cv_download_success','contact_form_success','email_click','contact_click')) as conversions
    from ev group by ev.path),
  full_ as (
    select agg.*, coalesce(scroll.avg_scroll, 0) as avg_scroll, coalesce(ent.n, 0) as entrances, coalesce(ext.n, 0) as exits,
      case when agg.sessions = 0 then 0 else round(100.0 * coalesce(ext.n, 0) / agg.sessions, 1) end as exit_rate
    from agg left join scroll using (path) left join ent using (path) left join ext using (path) where agg.views > 0 or agg.clicks > 0 or agg.cv_downloads > 0),
  counted as (select *, count(*) over () as total from full_)
  select jsonb_build_object('total', coalesce(max(total), 0), 'rows', coalesce(jsonb_agg(to_jsonb(c) - 'total' order by c.ord), '[]')) into r
  from (select counted.*, row_number() over (order by
      case when p_dir = 'asc' then 1 else -1 end * case p_sort when 'views' then views when 'visitors' then visitors when 'sessions' then sessions when 'engagement' then avg_engagement_ms
        when 'scroll' then avg_scroll when 'clicks' then clicks when 'exits' then exits when 'entrances' then entrances when 'exit_rate' then exit_rate when 'cv' then cv_downloads else views end,
      path) as ord
    from counted order by ord offset off limit lim) c;
  return r;
end $$;

-- Traffic sources: channel summary + paginated detail.
create or replace function public.analytics_sources(p_from timestamptz, p_to timestamptz, p_search text default '', p_limit integer default 25, p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb; lim integer := least(greatest(coalesce(p_limit, 25), 1), 200); off integer := greatest(coalesce(p_offset, 0), 0);
begin
  perform public.analytics_assert_admin();
  with ev as (select * from public.analytics_events where created_at >= p_from and created_at < p_to and session_id is not null),
  ch as (select channel, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors, count(*) filter (where event_name = 'page_view') as page_views,
      count(distinct session_id) filter (where event_name in ('cv_download_success','contact_form_success','email_click','contact_click')) as conversions from ev group by channel),
  d as (select channel, referrer_host, utm_source, utm_medium, utm_campaign, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors,
      count(*) filter (where event_name = 'page_view') as page_views, count(*) filter (where event_name = 'cv_download_success') as cv_downloads,
      count(distinct session_id) filter (where event_name in ('cv_download_success','contact_form_success','email_click','contact_click')) as conversions
    from ev group by channel, referrer_host, utm_source, utm_medium, utm_campaign),
  f as (select *, count(*) over () as total from d where coalesce(p_search, '') = '' or concat_ws(' ', channel, referrer_host, utm_source, utm_medium, utm_campaign) ilike '%' || replace(replace(p_search, '%', ''), '_', '') || '%')
  select jsonb_build_object(
    'channels', (select coalesce(jsonb_agg(to_jsonb(ch) order by ch.sessions desc), '[]') from ch),
    'total', (select coalesce(max(total), 0) from f),
    'rows', (select coalesce(jsonb_agg(to_jsonb(x) - 'total'), '[]') from (select * from f order by sessions desc, channel offset off limit lim) x)) into r;
  return r;
end $$;

-- Devices, browsers, operating systems and approximate geography (country / region only).
create or replace function public.analytics_devices(p_from timestamptz, p_to timestamptz) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public.analytics_assert_admin();
  with ev as (select * from public.analytics_events where created_at >= p_from and created_at < p_to and session_id is not null)
  select jsonb_build_object(
    'device', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(device_category, 'unknown') as name, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors from ev group by 1 order by 2 desc) t),
    'os', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(os, 'unknown') as name, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors from ev group by 1 order by 2 desc limit 12) t),
    'browser', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(browser, 'unknown') as name, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors from ev group by 1 order by 2 desc limit 12) t),
    'country', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(country, '??') as name, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors from ev group by 1 order by 2 desc limit 30) t),
    'region', (select coalesce(jsonb_agg(t), '[]') from (select concat_ws('-', coalesce(country, '??'), region) as name, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors from ev where region is not null group by 1 order by 2 desc limit 30) t),
    'locale', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(locale, 'n/a') as name, count(*) filter (where event_name = 'page_view') as views, count(distinct session_id) as sessions from ev group by 1 order by 2 desc) t)
  ) into r;
  return r;
end $$;

-- Raw event log (server-side filter, search and pagination).
create or replace function public.analytics_events_list(p_from timestamptz, p_to timestamptz, p_name text default '', p_search text default '', p_limit integer default 25, p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb; lim integer := least(greatest(coalesce(p_limit, 25), 1), 200); off integer := greatest(coalesce(p_offset, 0), 0);
begin
  perform public.analytics_assert_admin();
  with f as (
    select *, count(*) over () as total from public.analytics_events
    where created_at >= p_from and created_at < p_to and (coalesce(p_name, '') = '' or event_name = p_name)
      and (coalesce(p_search, '') = '' or concat_ws(' ', path, props::text, channel, referrer_host, country) ilike '%' || replace(replace(p_search, '%', ''), '_', '') || '%')
    order by created_at desc, id desc offset off limit lim)
  select jsonb_build_object('total', coalesce((select max(total) from f), (select count(*) from public.analytics_events where created_at >= p_from and created_at < p_to and (coalesce(p_name, '') = '' or event_name = p_name))),
    'rows', coalesce(jsonb_agg(jsonb_build_object('id', id, 'at', created_at, 'name', event_name, 'path', path, 'session', left(session_id, 8), 'channel', channel, 'device', device_category, 'country', country, 'props', props, 'engagement_ms', engagement_ms, 'scroll_pct', scroll_pct) order by created_at desc, id desc), '[]')) into r from f;
  return r;
end $$;

-- CV download report.
create or replace function public.analytics_cv(p_from timestamptz, p_to timestamptz, p_bucket text default 'day', p_tz text default 'Africa/Cairo', p_limit integer default 25, p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb; lim integer := least(greatest(coalesce(p_limit, 25), 1), 200); off integer := greatest(coalesce(p_offset, 0), 0);
begin
  perform public.analytics_assert_admin();
  if p_bucket not in ('hour','day','week','month') then raise exception 'invalid bucket'; end if;
  with ev as (select * from public.analytics_events where created_at >= p_from and created_at < p_to and event_name in ('cv_download_click','cv_download_success','cv_download_failed')),
  b as (select generate_series(date_trunc(p_bucket, p_from at time zone p_tz), date_trunc(p_bucket, (p_to - interval '1 second') at time zone p_tz), ('1 ' || p_bucket)::interval) as bucket),
  a as (select date_trunc(p_bucket, created_at at time zone p_tz) as bucket, count(*) filter (where event_name = 'cv_download_click') as clicks, count(*) filter (where event_name = 'cv_download_success') as downloads from ev group by 1),
  rows_ as (select *, count(*) over () as total from ev order by created_at desc, id desc offset off limit lim)
  select jsonb_build_object(
    'clicks', (select count(*) from ev where event_name = 'cv_download_click'),
    'downloads', (select count(*) from ev where event_name = 'cv_download_success'),
    'failed', (select count(*) from ev where event_name = 'cv_download_failed'),
    'series', (select coalesce(jsonb_agg(jsonb_build_object('bucket', to_char(b.bucket, 'YYYY-MM-DD"T"HH24:MI'), 'clicks', coalesce(a.clicks, 0), 'downloads', coalesce(a.downloads, 0)) order by b.bucket), '[]') from b left join a using (bucket)),
    'by_file', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(props->>'variant', 'other') as variant, coalesce(props->>'format', 'other') as format, count(*) filter (where event_name = 'cv_download_click') as clicks, count(*) filter (where event_name = 'cv_download_success') as downloads from ev where event_name <> 'cv_download_failed' group by 1, 2 order by 4 desc, 3 desc) t),
    'by_locale', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(locale, 'n/a') as name, count(*) filter (where event_name = 'cv_download_click') as clicks, count(*) filter (where event_name = 'cv_download_success') as downloads from ev group by 1 order by 3 desc, 2 desc) t),
    'by_page', (select coalesce(jsonb_agg(t), '[]') from (select path as name, count(*) filter (where event_name = 'cv_download_click') as clicks, count(*) filter (where event_name = 'cv_download_success') as downloads from ev group by 1 order by 3 desc, 2 desc limit 15) t),
    'by_channel', (select coalesce(jsonb_agg(t), '[]') from (select channel as name, count(*) filter (where event_name = 'cv_download_click') as clicks, count(*) filter (where event_name = 'cv_download_success') as downloads from ev group by 1 order by 3 desc, 2 desc) t),
    'by_device', (select coalesce(jsonb_agg(t), '[]') from (select coalesce(device_category, 'unknown') as name, count(*) filter (where event_name = 'cv_download_click') as clicks, count(*) filter (where event_name = 'cv_download_success') as downloads from ev group by 1 order by 3 desc, 2 desc) t),
    'total', coalesce((select max(total) from rows_), 0),
    'rows', (select coalesce(jsonb_agg(jsonb_build_object('at', created_at, 'name', event_name, 'path', path, 'file', props->>'file', 'variant', props->>'variant', 'format', props->>'format', 'locale', locale, 'channel', channel, 'device', device_category, 'country', country) order by created_at desc, id desc), '[]') from rows_)
  ) into r;
  return r;
end $$;

-- Anonymous visitor journeys. p_filter: all | cv | project | contact
create or replace function public.analytics_journeys(p_from timestamptz, p_to timestamptz, p_filter text default 'all', p_limit integer default 25, p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb; lim integer := least(greatest(coalesce(p_limit, 25), 1), 100); off integer := greatest(coalesce(p_offset, 0), 0);
begin
  perform public.analytics_assert_admin();
  with ev as (select * from public.analytics_events where created_at >= p_from and created_at < p_to and session_id is not null),
  s as (
    select session_id, min(created_at) as started_at, max(created_at) as last_at, count(*) filter (where event_name = 'page_view') as pages, count(*) as events,
      (array_agg(path order by created_at) filter (where event_name = 'page_view'))[1] as entry_page,
      (array_agg(channel order by created_at))[1] as channel, (array_agg(referrer_host order by created_at))[1] as referrer_host,
      (array_agg(device_category order by created_at))[1] as device, (array_agg(country order by created_at))[1] as country,
      bool_or(event_name in ('cv_download_click','cv_download_success')) as cv,
      bool_or(event_name in ('project_view','project_click')) as project,
      bool_or(event_name in ('contact_click','email_click','contact_form_submit','contact_form_success') or (event_name = 'section_view' and props->>'section' = 'contact')) as contact
    from ev group by session_id),
  f as (select *, count(*) over () as total from s where p_filter = 'all' or (p_filter = 'cv' and cv) or (p_filter = 'project' and project) or (p_filter = 'contact' and contact) order by started_at desc offset off limit lim)
  select jsonb_build_object('total', coalesce((select max(total) from f), 0),
    'rows', coalesce(jsonb_agg(jsonb_build_object('session', left(session_id, 8), 'session_full', session_id, 'started_at', started_at, 'last_at', last_at, 'pages', pages, 'events', events, 'entry_page', entry_page,
      'channel', channel, 'referrer_host', referrer_host, 'device', device, 'country', country, 'cv', cv, 'project', project, 'contact', contact) order by started_at desc), '[]')) into r from f;
  return r;
end $$;

create or replace function public.analytics_journey(p_session text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public.analytics_assert_admin();
  select coalesce(jsonb_agg(jsonb_build_object('at', created_at, 'name', event_name, 'path', path, 'props', props, 'engagement_ms', engagement_ms, 'scroll_pct', scroll_pct) order by created_at, id), '[]') into r
  from public.analytics_events where session_id = p_session;
  return r;
end $$;

-- Generic ordered funnel over sessions. Steps: [{"names":[..],"paths":[..],"prop":"k","value":"v"}, ...]. Each step must happen at or after the previous one.
create or replace function public.analytics__match(e public.analytics_events, step jsonb) returns boolean language sql immutable set search_path = public as $$
  select (step->'names' is null or e.event_name = any (array(select jsonb_array_elements_text(step->'names'))))
     and (step->'paths' is null or e.path = any (array(select jsonb_array_elements_text(step->'paths'))))
     and (step->>'prop' is null or e.props->>(step->>'prop') = step->>'value')
$$;

create or replace function public.analytics_funnel(p_from timestamptz, p_to timestamptz, p_steps jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer := jsonb_array_length(p_steps); i integer; counts jsonb := '[]'::jsonb; c integer;
begin
  perform public.analytics_assert_admin();
  drop table if exists pg_temp.f_prev; drop table if exists pg_temp.f_next;
  create temp table f_prev (session_id text primary key, t timestamptz) on commit drop;
  insert into f_prev select session_id, min(created_at) from public.analytics_events e
    where created_at >= p_from and created_at < p_to and session_id is not null and public.analytics__match(e, p_steps->0) group by session_id;
  select count(*) into c from f_prev; counts := counts || to_jsonb(c);
  for i in 1..n - 1 loop
    create temp table f_next (session_id text primary key, t timestamptz) on commit drop;
    insert into f_next select p.session_id, min(e.created_at) from f_prev p join public.analytics_events e on e.session_id = p.session_id
      where e.created_at >= p.t and e.created_at < p_to and public.analytics__match(e, p_steps->i) group by p.session_id;
    drop table f_prev; alter table f_next rename to f_prev;
    select count(*) into c from f_prev; counts := counts || to_jsonb(c);
  end loop;
  drop table if exists pg_temp.f_prev;
  return counts;
end $$;

create or replace function public.analytics_funnels(p_from timestamptz, p_to timestamptz) returns jsonb language plpgsql security definer set search_path = public as $$
declare home jsonb := '{"names":["page_view"],"paths":["/","/en","/ar"]}';
begin
  perform public.analytics_assert_admin();
  return jsonb_build_array(
    jsonb_build_object('id', 'contact', 'labels', jsonb_build_array('Homepage visit','Project view','Contact click / e-mail click / form started','Contact form sent'),
      'counts', public.analytics_funnel(p_from, p_to, jsonb_build_array(home, '{"names":["project_view"]}'::jsonb, '{"names":["contact_click","email_click","contact_form_submit"]}'::jsonb, '{"names":["contact_form_success"]}'::jsonb))),
    jsonb_build_object('id', 'cv', 'labels', jsonb_build_array('Page visit','CV download click','CV download confirmed by server'),
      'counts', public.analytics_funnel(p_from, p_to, jsonb_build_array('{"names":["page_view"]}'::jsonb, '{"names":["cv_download_click"]}'::jsonb, '{"names":["cv_download_success"]}'::jsonb))),
    jsonb_build_object('id', 'project', 'labels', jsonb_build_array('Homepage visit','Project view','External project link (repository / live site)'),
      'counts', public.analytics_funnel(p_from, p_to, jsonb_build_array(home, '{"names":["project_view"]}'::jsonb, '{"names":["project_click"],"prop":"kind","value":"external"}'::jsonb))));
end $$;

-- Real-time: activity inside the last p_minutes (default 5).
create or replace function public.analytics_realtime(p_minutes integer default 5) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb; m integer := least(greatest(coalesce(p_minutes, 5), 1), 60);
begin
  perform public.analytics_assert_admin();
  with ev as (select * from public.analytics_events where created_at > now() - make_interval(mins => m) and session_id is not null),
  cur as (select distinct on (session_id) session_id, path, channel, device_category from ev where event_name = 'page_view' order by session_id, created_at desc)
  select jsonb_build_object('window_minutes', m, 'now', now(),
    'active_sessions', (select count(distinct session_id) from ev),
    'active_pages', (select coalesce(jsonb_agg(t), '[]') from (select path, count(*) as sessions from cur group by path order by 2 desc, path limit 10) t),
    'sources', (select coalesce(jsonb_agg(t), '[]') from (select channel as name, count(*) as sessions from cur group by channel order by 2 desc) t),
    'latest', (select coalesce(jsonb_agg(t), '[]') from (select created_at as at, event_name as name, path, left(session_id, 8) as session, props from public.analytics_events order by created_at desc, id desc limit 25) t),
    'latest_cv', (select coalesce(jsonb_agg(t), '[]') from (select created_at as at, event_name as name, path, props->>'file' as file, device_category as device, country from public.analytics_events where event_name in ('cv_download_click','cv_download_success') order by created_at desc, id desc limit 10) t)) into r;
  return r;
end $$;

-- Error monitoring (no stack traces, no personal data are ever collected).
create or replace function public.analytics_errors(p_from timestamptz, p_to timestamptz) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  perform public.analytics_assert_admin();
  with ev as (select * from public.analytics_events where created_at >= p_from and created_at < p_to and event_category = 'error')
  select jsonb_build_object(
    'counts', (select coalesce(jsonb_agg(t), '[]') from (select event_name as name, count(*) as events, count(distinct session_id) as sessions from ev group by 1 order by 2 desc) t),
    'top', (select coalesce(jsonb_agg(t), '[]') from (select event_name as name, path, coalesce(props->>'message', props->>'file', props->>'endpoint', '') as detail, count(*) as events, max(created_at) as last_at from ev group by 1, 2, 3 order by 4 desc, 5 desc limit 15) t),
    'recent', (select coalesce(jsonb_agg(t), '[]') from (select created_at as at, event_name as name, path, props from ev order by created_at desc limit 20) t)) into r;
  return r;
end $$;

-- Execute rights: administrators only (checked inside) -> authenticated role; nothing for anon.
do $$
declare f text;
begin
  foreach f in array array[
    'analytics_get_settings()', 'analytics_set_settings(boolean,boolean,integer)', 'analytics_purge(integer)',
    'analytics_overview(timestamptz,timestamptz)', 'analytics_timeseries(timestamptz,timestamptz,text,text)', 'analytics_hourly(timestamptz,timestamptz,text)',
    'analytics_pages(timestamptz,timestamptz,text,text,text,integer,integer)', 'analytics_sources(timestamptz,timestamptz,text,integer,integer)',
    'analytics_devices(timestamptz,timestamptz)', 'analytics_events_list(timestamptz,timestamptz,text,text,integer,integer)',
    'analytics_cv(timestamptz,timestamptz,text,text,integer,integer)', 'analytics_journeys(timestamptz,timestamptz,text,integer,integer)', 'analytics_journey(text)',
    'analytics_funnel(timestamptz,timestamptz,jsonb)', 'analytics_funnels(timestamptz,timestamptz)', 'analytics_realtime(integer)', 'analytics_errors(timestamptz,timestamptz)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on function public.analytics__match(public.analytics_events, jsonb) from public, anon;
grant execute on function public.analytics__match(public.analytics_events, jsonb) to authenticated;
