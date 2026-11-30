import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { content } from '../../../src/core/src'
import { fetchPublished } from '../../../lib/remote'
import ClientOnlyPortfolio from '../../../components/ClientOnlyPortfolio'

// Used only by the admin Studio live-preview iframe. Never indexed.
export const metadata: Metadata = { title: 'Preview', robots: { index: false, follow: false } }

export default async function PreviewPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (lang !== 'en' && lang !== 'ar') notFound()
  return <ClientOnlyPortfolio initialLang={lang} initial={(await fetchPublished()) ?? content} />
}
