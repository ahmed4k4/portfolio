# Ahmed Adel | Personal Portfolio & Content Studio

A bilingual (English/Arabic) portfolio for **Ahmed Adel Fekry Abdelkader** (`Ahmed4k4`), focused on full-stack web development, embedded systems, IoT, PCB work and engineering projects. React + Vite monorepo with a static public site and a separate content dashboard.

## Workspace

- `apps/site` — public portfolio with English and Arabic routes, RTL layout, project case studies and SEO prerendering.
- `apps/dashboard` — private content studio for profile, skills, experience, education, services, projects and SEO.
- `packages/core/content/site.json` — canonical bilingual content and no-backend fallback.
- `supabase/migrations` — optional database schema and seed/update SQL.

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm ci
npm run dev:site
```

Run the dashboard in a second terminal with `npm run dev:admin`. Without Supabase environment variables, the public site reads `site.json`; the dashboard uses its local development adapter. Local mode is for editing and preview, not a shared production content store.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

The site build generates language routes, project pages, JSON-LD, canonical/hreflang metadata, sitemap and robots files.

## Optional Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env` and supply only the public project URL and publishable/anon key. Never place a `service_role` key in the browser app or repository.
3. Run migrations in order in the Supabase SQL Editor.
4. Create the first dashboard admin user in Supabase Auth and add its user ID to `public.site_admins`.
5. Set the public Supabase values in the site and dashboard deployment environments.

`0002_seed.sql` seeds Ahmed's profile on a fresh database. For an existing database created from the original template, apply `0003_seo.sql` after `0001_init.sql` to replace the template's content.

## Deployment

### Firebase Hosting (for the current `.web.app` domain)

1. Install the Firebase CLI once: `npm install -g firebase-tools`.
2. Run `firebase login` and select the existing Firebase project that owns `ahmed-4k4.web.app` with `firebase use --add`.
3. Build the public site: `npm ci` then `npm run build:site`.
4. Publish the generated `apps/site/dist` directory: `firebase deploy --only hosting`.

The repository includes `firebase.json`; it serves the pre-rendered English/Arabic pages and project routes from `apps/site/dist`. Keep the local `.firebaserc` file out of source control if it contains your personal project selection.

### Vercel alternative

The root `vercel.json` and `apps/site/vercel.json` are also retained for Vercel deployments. Use the monorepo root as the project root and configure the site build/output settings to build `apps/site`.

Build-time URL: `SITE_URL=https://ahmed-4k4.web.app`. Optional Supabase environment values: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Current public links: [ahmed-4k4.web.app](https://ahmed-4k4.web.app) and [GitHub Pages](https://ahmed4k4.github.io/CV-Ahmed-Adel/). This source package does not publish itself or modify the live domains automatically.

### Dashboard

Deploy `apps/dashboard` separately with output `apps/dashboard/dist`. Configure the same public Supabase values and `VITE_SITE_URL=https://ahmed-4k4.web.app`. Keep dashboard access private and protected by Supabase Auth and database policies.

## Profile files

The public site uses `apps/site/public/uploads/profile.webp` and `apps/site/public/uploads/resume.pdf`. Replace these when the portrait or CV is updated.
