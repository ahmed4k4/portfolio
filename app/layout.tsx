import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/alexandria'
import '@fontsource/instrument-serif/400.css'
import './globals.css'
import '../components/studio/styles.css'
import { content, tr } from '../src/core/src'
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed-4k4.web.app'),
  title: { default: tr(content.seo.title, 'en'), template: `%s | ${content.identity.nickname.en}` },
  description: tr(content.seo.description, 'en'),
  keywords: content.seo.keywords.en.split(',').map(x => x.trim()),
  alternates: { canonical: '/en', languages: { en: '/en', ar: '/ar' } },
  openGraph: { type: 'website', title: tr(content.seo.title, 'en'), description: tr(content.seo.description, 'en'), images: [content.seo.ogImage], siteName: content.identity.nickname.en },
  twitter: { card: 'summary_large_image', title: tr(content.seo.title, 'en'), description: tr(content.seo.description, 'en'), images: [content.seo.ogImage] },
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#080d18' }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" dir="ltr"><body>{children}</body></html> }
