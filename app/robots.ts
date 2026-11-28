import type { MetadataRoute } from 'next'
import { content } from '../src/core/src'
export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed-4k4.web.app').replace(/\/$/, '')
  return { rules: [{ userAgent: '*', allow: '/', disallow: '/admin' }], sitemap: `${base}/sitemap.xml` }
}
