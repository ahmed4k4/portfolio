import type { Metadata } from 'next'
import { content } from '../src/core/src'
import { fetchPublished } from '../lib/remote'
import HomeView from '../components/HomeView'
import { JsonLd, homeSchema } from '../lib/seo'

// "/" is the site's front door: Google reads the favicon, site name and brand signals from it, so it must answer 200 with
// the real English home page (canonical points to /en, hreflang to /ar) instead of redirecting.
export const revalidate = 300
export const metadata: Metadata = { alternates: { canonical: '/en', languages: { en: '/en', ar: '/ar', 'x-default': '/en' } } }

export default async function HomePage() {
  const active = (await fetchPublished()) ?? content
  const base = (process.env.NEXT_PUBLIC_SITE_URL || active.seo.siteUrl || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
  return <><JsonLd data={homeSchema(base, 'en', active)} /><HomeView lang="en" data={active} /></>
}
