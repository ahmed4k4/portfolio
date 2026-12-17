import type { MetadataRoute } from 'next'
import { content } from '../src/core/src'
// /admin and /preview stay crawlable on purpose: they answer with noindex (meta + X-Robots-Tag) and Google can only obey noindex if it may fetch the page.
export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }], sitemap: `${base}/sitemap.xml` }
}
