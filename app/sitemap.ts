import type { MetadataRoute } from 'next'
import { content } from '../src/core/src'
import { fetchPublished } from '../lib/remote'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const active = await fetchPublished() ?? content
  const base = (process.env.NEXT_PUBLIC_SITE_URL || active.seo.siteUrl || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
  // Same-day stamp (not `new Date()` on every request): crawlers learn to trust lastmod.
  const updated = new Date(new Date().toISOString().slice(0, 10))
  const alt = (path: string) => ({ languages: { en: `${base}/en${path}`, ar: `${base}/ar${path}`, 'x-default': `${base}/en${path}` } })
  const pages: MetadataRoute.Sitemap = []
  for (const lang of ['en', 'ar']) {
    pages.push({ url: `${base}/${lang}`, lastModified: updated, changeFrequency: 'weekly', priority: 1, alternates: alt('') })
    for (const section of ['web', 'embedded', 'ai', 'projects', 'cv']) pages.push({
      url: `${base}/${lang}/${section}`, lastModified: updated, changeFrequency: 'weekly', priority: section === 'projects' ? .9 : .8, alternates: alt(`/${section}`),
    })
  }
  const projects = active.projects.filter(project => project.status === 'published')
  for (const lang of ['en', 'ar']) {
    for (const project of projects) pages.push({
      url: `${base}/${lang}/work/${project.id}`,
      lastModified: updated,
      changeFrequency: 'monthly',
      priority: .7,
      alternates: alt(`/work/${project.id}`),
      images: project.gallery.map((image) => new URL(image, base).toString()),
    })
  }
  return pages
}
