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
- `/api/github-stats` → live public account/repository metrics and recent public comment events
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

For an already deployed database on migrations `0001`–`0006`, run `0007_portfolio_catalogue_and_media.sql` in the matching Supabase SQL Editor. It refreshes project and skill JSONB records, canonical SEO links, CV references and media MIME/size settings, while preserving unrecognized project and skill IDs created in the CMS.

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
GITHUB_TOKEN= # optional, server-only
```

Never expose a Supabase `service_role` key in browser code or a `NEXT_PUBLIC_` variable.

## Content and media model

`src/core/content/site.json` is the bundled local source. Supabase `site_published` and `site_drafts` store profile details, navigation, theme, SEO, links, skills, projects, stages, case-study text, image references and all six CV references inside JSONB content. Binary media is stored in the public `media` Supabase Storage bucket under `uploads/`; the database stores each media URL rather than embedding binary file contents in JSONB.

The initial project catalog contains 34 published entries and 84 skills. Every project includes three WebP concept assets (cover, architecture, workflow). These are explanatory visuals, not original device screenshots. The admin project gallery allows multiple images per project; PNG/JPEG/WebP uploads are converted in-browser to WebP (up to 1400 px wide, quality 0.82) and then saved to Storage. PDF and DOCX are supported for CV uploads.

## CV downloads

All three versions are included in `public/cv/` and in the package-level `CV/` folder, each in PDF and DOCX. Local downloads go through `/api/cv/[name]`, which uses a strict six-file allowlist, correct MIME type, attachment headers and `nosniff`. When an administrator replaces a CV with a Supabase Storage file, the saved URL is used and the `download` parameter forces file download.

## GitHub activity

The site endpoint fetches repositories, stars, forks, followers and open issues/PRs. It also counts `IssueCommentEvent`, `PullRequestReviewCommentEvent` and `CommitCommentEvent` from up to 300 recent public events. The UI states that this is a recent event count, not lifetime comments. API responses are cached for one hour. Use a server-only `GITHUB_TOKEN` to improve rate limits.

The sibling `github-profile/.github/workflows/update-stats.yml` updates SVG and JSON stats once per day (`04:23 UTC`) after the profile files are pushed to the user's public profile repository and Actions write access is enabled.

## SEO, accessibility and motion

The canonical host is set in metadata, hreflang alternates, project URLs, robots and sitemap. Sitemap entries include each published project and its WebP gallery images. The global Person JSON-LD connects the site with the GitHub/LinkedIn profiles. Admin/API routes are disallowed for crawlers. The native pointer remains enabled on every route; the custom reticle is decorative only. Motion respects `prefers-reduced-motion`, and images use lazy loading outside the main profile portrait.

## Release validation

The package report documents static validation and CV visual review. A full dependency-installed production build and real-device browser QA must be run after `npm install` in a network-enabled environment. The live Supabase migration, Auth UUID grant, Vercel deployment, Search Console submission and GitHub push are owner-side steps and have not been performed by this local package build.
