# Ahmed4k4 Personal Portfolio — Next.js

A single Next.js application for the public bilingual portfolio and the protected admin content studio. One deployment and one domain serve both.

## Routes

- `/` — redirects to `/en`
- `/en` — English portfolio
- `/ar` — Arabic portfolio with RTL layout
- `/en/web`, `/en/embedded`, `/en/ai`, `/en/projects` and `/en/cv` — focused discipline, project and CV pages (matching `/ar/...` routes)
- `/en/work/<project-id>` and `/ar/work/<project-id>` — project case studies
- `/admin` — Supabase Auth protected content editor; excluded from indexing
- `/sitemap.xml` and `/robots.txt` — generated SEO endpoints

## Stack

Next.js App Router 15.5, React 19, TypeScript, Supabase Auth + PostgreSQL + Row Level Security, JSON-LD, responsive CSS motion and optimized local WebP assets.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. The public portfolio uses bundled `src/core/content/site.json` when Supabase is not configured. Set `NEXT_PUBLIC_SITE_URL` to the production domain before deploying.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/` in numeric order: `0001_init.sql`, `0002_seed.sql`, `0003_lock_admin_bootstrap.sql`, `0004_lock_media_listing.sql`, then `0005_publish_curated_engineering_portfolio.sql`, then `0006_refresh_portfolio_catalogue.sql` to publish the current 21-project catalogue, 66 skills and 14-proposal roadmap. If 0005 is already applied on the live database, run 0006 in the Supabase SQL Editor.
3. Create your own email/password user in Supabase Authentication and disable public sign-ups after setup.
4. Copy the user UUID and provision it as an administrator:

```sql
insert into public.site_admins(user_id)
values ('YOUR_AUTH_USER_UUID');
```

5. Configure `.env.local` and the hosting provider:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=https://YOUR_FINAL_DOMAIN
```

Never expose a Supabase `service_role` key in browser code or in any `NEXT_PUBLIC_` variable. The public site reads published content; the admin editor uses Supabase Auth, an allowlisted `site_admins` record and RLS.

## One-host deployment

Deploy this folder as a single Next.js app. If the whole bundle is in one Git repository, set the hosting Root Directory to `personal-website`. The public site and `/admin` use the same domain and deployment.

## Content and multi-page navigation

`src/core/content/site.json` is the local source of truth. Migration `0006_refresh_portfolio_catalogue.sql` refreshes the published database content from the current canonical `site.json` after the initial migrations. Published content from Supabase is used when configured. The bilingual site now has dedicated `/en/web`, `/en/embedded`, `/en/ai`, `/en/projects` and `/en/cv` pages (and matching `/ar/...` routes). Individual project case studies remain at `/[lang]/work/<id>`.

The CV Library serves the updated PDFs from `public/cv/`: comprehensive engineering CV, Web Developer CV and Embedded Systems CV. The comprehensive Word version is also downloadable. Project cards use the curated SVG illustrations copied to `public/projects/`.

## Live GitHub metrics

`/api/github-stats` reads the public GitHub profile and owned repositories, calculating public repository count, followers, stars, forks and open issues/PRs. Watchers are not displayed because GitHub reports that repository field as an alias of stars. The website caches GitHub responses for one hour. Recent public comment events are counted only from the latest activity events exposed by GitHub (up to 300); this is explicitly not presented as a lifetime comment total. An optional server-only `GITHUB_TOKEN` can be configured to raise the API rate limit.

## Verification

```bash
npm run typecheck
npm run build
```

The curated site includes 21 published entries (including itemised earlier web work and an AI API prototype) and 66 grouped skills, grouped into dedicated Web, Embedded/IoT, AI and all-project pages. Attendance/time tracking is represented as a major Archai Hub module. NetworkMonitor is marked in development with flow/data-attribution audit limitations. The older NFC hospital patient-profile interface is only a prototype. Fourteen roadmap projects are separate from completed work; the UAV/drone is not represented as a completed or flight-tested product.
