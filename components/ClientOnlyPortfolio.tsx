'use client'
import dynamic from 'next/dynamic'
import type { Content, Lang } from '../src/core/src'

// Loaded only inside the admin Studio preview, so normal visitors never download the site content bundle.
const PreviewHome = dynamic(() => import('./PortfolioClient'), { ssr: false })
export default function ClientOnlyPortfolio({ initialLang, initial }: { initialLang: Lang; initial?: Content }) {
  return <PreviewHome initialLang={initialLang} initial={initial} />
}
