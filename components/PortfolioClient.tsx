'use client'
import { useEffect, useState } from 'react'
import HomeView from './HomeView'
import { content, ContentSchema, type Content, type Lang } from '../src/core/src'

/** Used only by the admin Studio iframe (?preview=1): receives unsaved content via postMessage. */
export default function PreviewHome({ initialLang = 'en', initial }: { initialLang?: Lang; initial?: Content }) {
  const [live, setLive] = useState<Content>(initial ?? content)
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source !== window.parent || e.data?.type !== 'preview') return; const r = ContentSchema.safeParse(e.data.content); if (r.success) setLive(r.data) }
    addEventListener('message', on); return () => removeEventListener('message', on)
  }, [])
  return <HomeView lang={initialLang} data={live} />
}
