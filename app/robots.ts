import type { MetadataRoute } from 'next'
import { content } from '../src/core/src'
export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/preview', '/api/'] }], sitemap: `${base}/sitemap.xml` }
}
