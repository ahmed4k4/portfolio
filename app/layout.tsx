import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/alexandria'
import './globals.css'
import { content, tr } from '../src/core/src'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed4k4.vercel.app'),
  title: { default: tr(content.seo.title, 'en'), template: `%s | ${content.identity.nickname.en}` },
  description: tr(content.seo.description, 'en'),
  keywords: content.seo.keywords.en.split(',').map((x) => x.trim()),
  alternates: { canonical: '/en', languages: { en: '/en', ar: '/ar' } },
  openGraph: { type: 'website', title: tr(content.seo.title, 'en'), description: tr(content.seo.description, 'en'), images: [content.seo.ogImage], siteName: content.identity.nickname.en },
  twitter: { card: 'summary_large_image', title: tr(content.seo.title, 'en'), description: tr(content.seo.description, 'en'), images: [content.seo.ogImage] },
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
}
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1,
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#07111d' }, { media: '(prefers-color-scheme: light)', color: '#f7f6f2' }],
}

// Runs before first paint so language direction and theme are right on every route (no flash, no wrong RTL/LTR).
const BOOT = `(function(){try{var d=document.documentElement,p=location.pathname.split('/')[1];if(p==='ar'||p==='en'){d.lang=p;d.dir=p==='ar'?'rtl':'ltr'}d.classList.add('js');var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})()`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const siteUrl = content.seo.siteUrl || 'https://ahmed4k4.vercel.app'
  const personSchema = {
    '@context': 'https://schema.org', '@type': 'Person',
    name: content.identity.name.en, alternateName: [content.identity.nickname.en, 'أحمد عادل فكري عبدالقادر'],
    url: siteUrl, image: new URL(content.identity.photo || '/uploads/profile.webp', siteUrl).toString(),
    jobTitle: content.identity.role.en, description: content.seo.description.en, email: `mailto:${content.identity.email}`,
    sameAs: content.links.filter((link) => ['GitHub', 'LinkedIn'].includes(link.label)).map((link) => link.url),
    knowsAbout: content.skills.map((skill) => skill.name),
  }
  return (
    <html lang="en" dir="ltr" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, '\\u003c') }} />
        {children}
      </body>
    </html>
  )
}
