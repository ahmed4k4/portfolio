import type { MetadataRoute } from 'next'
import { content } from '../src/core/src'
import { fetchPublishedMeta } from '../lib/remote'

/**
 * Only public, indexable, canonical URLs. `lastModified` is the real time the content was last published from the Studio
 * (site_published.updated_at); when that is unknown the field is omitted rather than faked, because Google ignores sitemaps whose lastmod is always "today".
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const meta = await fetchPublishedMeta()
  const active = meta?.content ?? content
  const lastModified = meta?.updatedAt ?? undefined
  const base = (process.env.NEXT_PUBLIC_SITE_URL || active.seo.siteUrl || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
  const alt = (path: string) => ({ languages: { en: `${base}/en${path}`, ar: `${base}/ar${path}`, 'x-default': `${base}/en${path}` } })
  const pages: MetadataRoute.Sitemap = []
  for (const lang of ['en', 'ar']) {
    pages.push({ url: `${base}/${lang}`, lastModified, alternates: alt('') })
    for (const section of ['web', 'embedded', 'ai', 'projects', 'cv']) pages.push({ url: `${base}/${lang}/${section}`, lastModified, alternates: alt(`/${section}`) })
    pages.push({ url: `${base}/${lang}/privacy`, lastModified, alternates: alt('/privacy') })
  }
  const projects = active.projects.filter((project) => project.status === 'published')
  for (const lang of ['en', 'ar']) {
    for (const project of projects) pages.push({
      url: `${base}/${lang}/work/${project.id}`, lastModified, alternates: alt(`/work/${project.id}`),
      images: project.gallery.map((image) => new URL(image, base).toString()),
    })
  }
  return pages
}
