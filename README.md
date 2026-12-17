# Ahmed4k4 Personal Portfolio — Next.js

The bilingual personal portfolio and protected admin studio run from one Next.js deployment and one canonical domain: `https://ahmed4k4.vercel.app`.

## Routes

- `/` → redirects to `/en`
- `/en` and `/ar` → main portfolio (English LTR / Arabic RTL)
- `/[lang]/web`, `/[lang]/embedded`, `/[lang]/ai` → specialty catalogues
- `/[lang]/projects` → complete project index
- `/[lang]/cv` → Comprehensive, Web and Embedded CV downloads (PDF + Word)
- `/[lang]/work/<project-id>` → individual case studies
- `/admin` → Supabase Auth protected content studio; noindex
- `/sitemap.xml` and `/robots.txt` → generated SEO resources
- `/api/github-stats` → GitHub metrics snapshot generated from public REST comment endpoints by GitHub Actions
- `/api/cv/<allowed-filename>` → forced CV file download with safe allowlist

## Stack

Next.js 15 App Router, React 19, TypeScript, Supabase Auth, PostgreSQL, Row Level Security, JSONB content records, Supabase Storage, local WebP artwork, responsive CSS motion and JSON-LD structured data.

## Local development

```bash
cp .env.example .env.local
npm install
npm run typecheck
npm run build
npm run dev
```

Open `http://localhost:3000`. The bundled `src/core/content/site.json` provides a complete public fallback when Supabase is not configured. The production site URL is configured as `https://ahmed4k4.vercel.app`.

## Supabase migrations and administrator setup

For a new database, run these migrations in numeric order:

1. `0001_init.sql`
2. `0002_seed.sql`
3. `0003_lock_admin_bootstrap.sql`
4. `0004_lock_media_listing.sql`
5. `0005_publish_curated_engineering_portfolio.sql`
6. `0006_refresh_portfolio_catalogue.sql`
7. `0007_portfolio_catalogue_and_media.sql`
8. `0008_secure_lms_drm_catalogue.sql`

For an already deployed database on migrations `0001`–`0006`, run `0007_portfolio_catalogue_and_media.sql`, then `0008_secure_lms_drm_catalogue.sql` in the matching Supabase SQL Editor. The latter corrects the LMS case study so it describes DRM-protected playback separately from Cloudflare R2 object storage.

Administrator provisioning is explicit by design. Sign in at `/admin`; the access screen displays the signed-in Auth UUID and a copyable SQL statement. Run that statement in the SQL Editor of the **same Supabase project** used by the deployment, then choose **Check access again**. Do not add a browser-side auto-claim function or expose service-role credentials.

```sql
insert into public.site_admins (user_id)
values ('YOUR_AUTH_USER_UUID'::uuid)
on conflict (user_id) do nothing;
```

Configure:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=https://ahmed4k4.vercel.app

```

Never expose a Supabase `service_role` key in browser code or a `NEXT_PUBLIC_` variable.

## Content and media model

`src/core/content/site.json` is the bundled local source. Supabase `site_published` and `site_drafts` store profile details, navigation, theme, SEO, links, skills, projects, stages, case-study text, image references and all six CV references inside JSONB content. Binary media is stored in the public `media` Supabase Storage bucket under `uploads/`; the database stores each media URL rather than embedding binary file contents in JSONB.

The initial project catalog contains 34 published entries and 84 skills. Every project includes three WebP concept assets (cover, architecture, workflow). These are explanatory visuals, not original device screenshots. The admin project gallery allows multiple images per project; PNG/JPEG/WebP uploads are converted in-browser to WebP (up to 1400 px wide, quality 0.82) and then saved to Storage. PDF and DOCX are supported for CV uploads.

## CV downloads

All three versions are included in `public/cv/` and in the package-level `CV/` folder, each in PDF and DOCX. Local downloads go through `/api/cv/[name]`, which uses a strict six-file allowlist, correct MIME type, attachment headers and `nosniff`. When an administrator replaces a CV with a Supabase Storage file, the saved URL is used and the `download` parameter forces file download.

## GitHub activity

The site endpoint reads the latest JSON snapshot from `https://raw.githubusercontent.com/ahmed4k4/ahmed4k4/main/assets/github-stats.json` without browser/Next.js caching. GitHub Actions rebuilds it twice daily. The comments total is generated from paginated GitHub GraphQL user comment connections (public Issue/PR comments, Discussion comments/replies and commit comments) and paginated pull-request review contributions (inline review comments and text reviews), across all public repositories, not just repositories owned by the account and not just the last 300 events.

The workflow in `github-profile/.github/workflows/update-stats.yml` runs twice daily (`04:23` and `16:23 UTC`). Publish the contents of `github-profile/` at the root of the special `ahmed4k4/ahmed4k4` profile repository, enable Actions write access and run **Refresh profile statistics** once manually to create the first snapshot. The website GitHub metrics route is dynamic and fetches the current raw JSON snapshot without Next.js caching. The source JSON changes after each successful scheduled GitHub Actions run; the old snapshot format is intentionally rejected so a stale zero is never displayed as the new all-time total.

## SEO, accessibility and motion

The canonical host is set in metadata, hreflang alternates, project URLs, robots and sitemap. Sitemap entries include each published project and its WebP gallery images. The global Person JSON-LD connects the site with the GitHub/LinkedIn profiles. Admin/API routes are disallowed for crawlers. The native pointer remains enabled on every route; the custom reticle is desktop-only. Motion respects `prefers-reduced-motion`; expensive cursor tracking, strong blur and hover transforms are disabled on touch/mobile. Specialty pages share the main site colour tokens, and responsive rules constrain content width to avoid horizontal overflow.

## Release validation

The package report documents static validation and CV visual review. A full dependency-installed production build and real-device browser QA must be run after `npm install` in a network-enabled environment. The live Supabase migration, Auth UUID grant, Vercel deployment, Search Console submission and GitHub push are owner-side steps and have not been performed by this local package build.

## Analytics (privacy-first, first-party)

Events go from `components/Tracker.tsx` to `POST /api/collect`, are validated again on the server (`lib/analytics-core.ts`) and stored in Supabase through the `analytics_track` RPC. Only admins can read them (`is_admin()` inside every reporting RPC). Stored: random visitor id, random session id, page path without query or hash, channel, referrer host, UTM values, device class, browser, OS, country (from the CDN header). Never stored: IP address, user agent string, cookies, fingerprints, GPS, form text. Do-Not-Track, Global Privacy Control and the visitor opt-out switch everything off; `/en/privacy` and `/ar/privacy` let a visitor opt out or erase their data. Reports are in Studio → Insights → Analytics (timezone Africa/Cairo, stored as UTC; CSV export; print layout).

Setup: run `supabase/migrations/0013_analytics.sql` in the Supabase SQL editor (the optional `pg_cron` retention line is commented inside). No new environment variables are needed beyond the existing `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_SITE_URL`.

Tests: `npm test` (taxonomy and validation). SQL tests are in `tests/sql/` and run against any Postgres 16 with `00_supabase_stub.sql` loaded first.

## Indexing audit

`npm run audit:site -- https://ahmed4k4.vercel.app --out audit-report.md` checks every sitemap URL for status, redirects, robots meta, X-Robots-Tag, canonical, hreflang, JSON-LD validity, thin content and orphan pages. It measures technical indexability only; Google's actual index status is visible only in Search Console.

Owner steps after deploy: (1) Search Console → Sitemaps → resubmit `/sitemap.xml`; (2) URL Inspection → Request indexing for `/en`, `/ar` and the main project pages; (3) request a recrawl of the homepage so Google refreshes the favicon; (4) re-run the audit and compare. Note that content published from Supabase overrides `site.json`, so edit keywords in the Studio too if they were saved there.
