import type { MetadataRoute } from 'next'
import { content } from '../src/core/src'
import { fetchPublished } from '../lib/remote'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const active = await fetchPublished() ?? content
  const base = (process.env.NEXT_PUBLIC_SITE_URL || active.seo.siteUrl || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
  const pages: MetadataRoute.Sitemap = []
  for (const lang of ['en', 'ar']) {
    pages.push({ url: `${base}/${lang}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 })
    for (const section of ['web', 'embedded', 'ai', 'projects', 'cv']) pages.push({
      url: `${base}/${lang}/${section}`, lastModified: new Date(), changeFrequency: 'weekly', priority: section === 'projects' ? .9 : .8,
    })
  }
  const projects = active.projects.filter(project => project.status === 'published')
  for (const lang of ['en', 'ar']) {
    for (const project of projects) pages.push({
      url: `${base}/${lang}/work/${project.id}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: .7,
      images: project.gallery.map((image) => new URL(image, base).toString()),
    })
  }
  return pages
}
