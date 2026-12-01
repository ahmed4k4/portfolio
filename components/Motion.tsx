'use client'
import { useEffect, useState } from 'react'

/** One IntersectionObserver reveals every `.rv` element once. Cheap: no scroll listeners, transform/opacity only. */
export function RevealOnScroll() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.rv:not(.is-in)'))
    if (reduced || !('IntersectionObserver' in window)) { nodes.forEach((n) => n.classList.add('is-in')); return }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.08 })
    nodes.forEach((n) => io.observe(n))
    // elements added later (filters, async panels)
    const mo = new MutationObserver(() => document.querySelectorAll<HTMLElement>('.rv:not(.is-in):not([data-seen])').forEach((n) => { n.dataset.seen = '1'; io.observe(n) }))
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
  return null
}

/** Short count-up for live numbers. Starts at 0 on mount, so server HTML never flashes a wrong value. */
export function CountUp({ value, format }: { value: number | null; format: (n: number) => string }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (value === null) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || value < 2) { setN(value); return }
    let raf = 0; const t0 = performance.now(); const dur = 900
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / dur); setN(Math.round(value * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [value])
  return <>{value === null ? '—' : format(n)}</>
}

/**
 * Scroll-driven layer (one rAF-throttled passive listener):
 *  - reading-progress bar for browsers without CSS scroll timelines (Firefox / older Safari)
 *  - `.is-scrolled` on the header
 *  - `--sp` on every 3D scene (-1…1, position in the viewport) so scenes turn as you scroll, also on phones
 *  - `--par` on `[data-parallax]` elements for gentle depth
 * Everything except the progress bar and header state is skipped for reduced motion.
 */
export function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const bar = document.querySelector<HTMLElement>('.progress')
    const header = document.querySelector<HTMLElement>('.site-header')
    const native = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: scroll()')
    let scenes: HTMLElement[] = [], para: HTMLElement[] = [], queued = false, tid = 0
    const collect = () => {
      scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'))
      para = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))
    }
    const update = () => {
      queued = false
      const y = window.scrollY, max = Math.max(1, root.scrollHeight - innerHeight), p = Math.min(1, Math.max(0, y / max))
      root.style.setProperty('--scroll', p.toFixed(4))
      header?.classList.toggle('is-scrolled', y > 8)
      if (bar && !native) { bar.style.display = 'block'; bar.style.animation = 'none'; bar.style.transform = `scaleX(${p.toFixed(4)})` }
      if (reduced) return
      const vh = innerHeight
      for (const el of scenes) {
        const r = el.getBoundingClientRect()
        if (r.bottom < -120 || r.top > vh + 120) continue
        el.style.setProperty('--sp', Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh)).toFixed(3))
      }
      for (const el of para) {
        const r = el.getBoundingClientRect()
        if (r.bottom < -200 || r.top > vh + 200) continue
        el.style.setProperty('--par', `${(-(r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax || '0.08')).toFixed(1)}px`)
      }
    }
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update) } }
    const refresh = () => { clearTimeout(tid); tid = window.setTimeout(() => { collect(); queue() }, 120) }
    collect(); update()
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', refresh, { passive: true })
    const mo = new MutationObserver(refresh); mo.observe(document.body, { childList: true, subtree: true })
    return () => { removeEventListener('scroll', queue); removeEventListener('resize', refresh); mo.disconnect(); clearTimeout(tid) }
  }, [])
  return null
}

/** Pauses CSS animations of 3D scenes that are off-screen and flags lightweight mode on weak / touch devices. */
export function PerfGuard() {
  useEffect(() => {
    const root = document.documentElement
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    const weak = (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2) || nav.connection?.saveData === true
    if (weak || window.matchMedia('(max-width: 900px)').matches) root.classList.add('lite')
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '80px' })
    document.querySelectorAll('[data-scene], .fx-back').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])
  return null
}

/** Keeps <html lang/dir> in step with the page language on client-side navigation (the boot script only runs on a full load). */
export function LangSync({ lang }: { lang: 'en' | 'ar' }) {
  useEffect(() => {
    const d = document.documentElement
    d.lang = lang; d.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  return null
}
