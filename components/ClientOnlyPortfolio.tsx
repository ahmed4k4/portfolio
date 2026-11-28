'use client'
import PortfolioClient from './PortfolioClient'
import type { Lang } from '../src/core/src'
export default function ClientOnlyPortfolio({ initialLang, initialProject }: { initialLang: Lang; initialProject?: string }) {
  return <PortfolioClient initialLang={initialLang} initialProject={initialProject}/>
}
