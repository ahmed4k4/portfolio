import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/alexandria'
import './globals.css'
import './scenes.css'
import { content, tr } from '../src/core/src'
import { JsonLd, identitySchema } from '../lib/seo'
import Tracker from '../components/Tracker'

// Google Search Console ownership token (the content of the google-site-verification meta tag).
const GOOGLE_VERIFICATION = '506ndYBG16iCIa5kgesRqLvspEvdSNPHfZ3Svv8VP_U'

const ICON_V = '20261206'
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: tr(content.seo.title, 'en'), template: `%s | ${content.identity.nickname.en}` },
  description: tr(content.seo.description, 'en'),
  applicationName: content.identity.nickname.en,
  keywords: Array.from(new Set(content.seo.keywords.en.split(',').map((x) => x.trim()).filter(Boolean))).slice(0, 15),
  authors: [{ name: content.identity.name.en, url: SITE }],
  creator: content.identity.name.en,
  publisher: content.identity.name.en,
  category: 'technology',
  formatDetection: { telephone: false, email: false, address: false },
  // No site-wide canonical here: every route declares its own (a shared one would mislabel /admin, /preview and 404 pages).
  openGraph: { type: 'website', title: tr(content.seo.title, 'en'), description: tr(content.seo.description, 'en'), images: [content.seo.ogImage], siteName: content.identity.nickname.en, locale: 'en_US', alternateLocale: ['ar_EG'] },
  twitter: { card: 'summary_large_image', title: tr(content.seo.title, 'en'), description: tr(content.seo.description, 'en'), images: [content.seo.ogImage] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  verification: {
    google: content.seo.googleVerification || process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || GOOGLE_VERIFICATION,
    other: (content.seo.bingVerification || process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION) ? { 'msvalidate.01': (content.seo.bingVerification || process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION) as string } : undefined,
  },
  // ?v= is bumped whenever the logo changes: new URLs force Google and browsers to re-fetch the icon instead of reusing the cached old one.
  icons: { icon: [{ url: `/favicon.ico?v=${ICON_V}`, sizes: '48x48' }, { url: `/icon-48.png?v=${ICON_V}`, sizes: '48x48', type: 'image/png' }, { url: `/icon-96.png?v=${ICON_V}`, sizes: '96x96', type: 'image/png' }, { url: `/icon-192.png?v=${ICON_V}`, sizes: '192x192', type: 'image/png' }, { url: `/favicon.svg?v=${ICON_V}`, type: 'image/svg+xml' }], shortcut: `/favicon.ico?v=${ICON_V}`, apple: `/apple-touch-icon.png?v=${ICON_V}` },
  manifest: `/site.webmanifest?v=${ICON_V}`,
}
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1,
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#07111d' }, { media: '(prefers-color-scheme: light)', color: '#f7f6f2' }],
}

// Runs before first paint so language direction and theme are right on every route (no flash, no wrong RTL/LTR).
const BOOT = `(function(){try{var d=document.documentElement,q=location.pathname.split('/').filter(Boolean),p=q[0]==='preview'?q[1]:q[0];if(p==='ar'||p==='en'){d.lang=p;d.dir=p==='ar'?'rtl':'ltr'}d.classList.add('js');var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})()`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" dir="ltr" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body>
        <JsonLd data={identitySchema(SITE, content)} />
        {children}
        <Tracker />
      </body>
    </html>
  )
}
