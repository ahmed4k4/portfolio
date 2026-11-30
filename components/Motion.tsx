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
