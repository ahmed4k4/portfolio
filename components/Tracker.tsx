'use client'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { classifyClick, decorateCvHref, flushNow, track, trackingAllowed, untracked } from '../lib/analytics-client'
import { scrub } from '../lib/analytics-core'

const THRESHOLDS = [25, 50, 75, 90]
const SECTIONS = ['about', 'skills', 'work', 'experience', 'services', 'contact']

/** Mounts once in the root layout. Page views, engagement, scroll depth, clicks and errors; never reads form fields or keystrokes. */
export default function Tracker() {
  const pathname = usePathname()
  const page = useRef<{ path: string; ms: number; fired: Set<number>; seen: Set<string> } | null>(null)
  const last = useRef<{ path: string; t: number } | null>(null)
  const active = useRef(Date.now())
  const errors = useRef(0)

  const closePage = () => {
    const p = page.current
    if (p && p.ms >= 1000) track('engagement', { path: p.path, ms: p.ms })
    if (p) p.ms = 0
  }

  // One-time global listeners.
  useEffect(() => {
    if (!trackingAllowed()) return
    const touch = () => { active.current = Date.now() }
    const tick = window.setInterval(() => { if (page.current && document.visibilityState === 'visible' && Date.now() - active.current < 20_000) page.current.ms += 1000 }, 1000)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null
      if (!a || untracked(location.pathname)) return
      const info = classifyClick(a)
      if (!info) return
      if (info.cv) decorateCvHref(a)
      track(info.name, { props: info.props })
      if (info.name !== 'nav_click' && info.name !== 'cta_click') flushNow(true)
    }
    let raf = 0
    const onScroll = () => {
      touch()
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const p = page.current
        if (!p) return
        const doc = document.documentElement
        const pct = Math.min(100, ((window.scrollY + window.innerHeight) / Math.max(1, doc.scrollHeight)) * 100)
        for (const t of THRESHOLDS) if (pct >= t && !p.fired.has(t)) { p.fired.add(t); track('scroll_depth', { path: p.path, scroll: t }) }
      })
    }
    const onHide = () => { if (document.visibilityState === 'hidden') { closePage(); flushNow(true) } }
    const onErr = (e: ErrorEvent) => {
      if (errors.current >= 5 || !e.message || /^script error/i.test(e.message) || (e.filename && !e.filename.startsWith(location.origin))) return
      errors.current++; track('js_error', { props: { message: scrub(e.message, 120) } })
    }
    const onRej = (e: PromiseRejectionEvent) => {
      if (errors.current >= 5) return
      errors.current++; track('js_error', { props: { message: scrub(String((e.reason as Error | undefined)?.message || 'unhandled rejection'), 120) } })
    }
    document.addEventListener('click', onClick, true); document.addEventListener('auxclick', onClick, true)
    window.addEventListener('scroll', onScroll, { passive: true })
    for (const ev of ['pointermove', 'keydown', 'touchstart']) window.addEventListener(ev, touch, { passive: true })
    document.addEventListener('visibilitychange', onHide); window.addEventListener('pagehide', onHide)
    window.addEventListener('error', onErr); window.addEventListener('unhandledrejection', onRej)
    return () => {
      window.clearInterval(tick)
      document.removeEventListener('click', onClick, true); document.removeEventListener('auxclick', onClick, true)
      window.removeEventListener('scroll', onScroll)
      for (const ev of ['pointermove', 'keydown', 'touchstart']) window.removeEventListener(ev, touch)
      document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', onHide)
      window.removeEventListener('error', onErr); window.removeEventListener('unhandledrejection', onRej)
    }
  }, [])

  // Every route change = one page view (the guard stops React Strict Mode / re-renders from counting twice).
  useEffect(() => {
    if (!pathname || untracked(pathname) || !trackingAllowed()) return
    if (last.current && last.current.path === pathname && Date.now() - last.current.t < 1500) return
    closePage()
    last.current = { path: pathname, t: Date.now() }
    page.current = { path: pathname, ms: 0, fired: new Set(), seen: new Set() }
    active.current = Date.now()
    track('page_view', { path: pathname })
    const work = /^\/(?:en|ar)\/work\/([^/]+)$/.exec(pathname)
    if (work) track('project_view', { path: pathname, props: { project: work[1] } })
    const obs = new IntersectionObserver((entries) => {
      for (const en of entries) {
        const id = (en.target as HTMLElement).id
        if (en.isIntersecting && page.current && !page.current.seen.has(id)) { page.current.seen.add(id); track('section_view', { path: pathname, props: { section: id } }) }
      }
    }, { threshold: 0.35 })
    const t = window.setTimeout(() => { for (const id of SECTIONS) { const el = document.getElementById(id); if (el) obs.observe(el) } }, 700)
    return () => { window.clearTimeout(t); obs.disconnect() }
  }, [pathname])

  return null
}
