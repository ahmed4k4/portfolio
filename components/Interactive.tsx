'use client'
import { useEffect, useRef } from 'react'

const fine = () => matchMedia('(pointer: fine)').matches && innerWidth > 900 && !matchMedia('(prefers-reduced-motion: reduce)').matches

/** Mouse-reactive network behind the page. Desktop only, ~40fps, paused when hidden; DPR capped for low GPU load. */
export function BackgroundFX() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv || !fine()) return
    const ctx = cv.getContext('2d', { alpha: true })
    if (!ctx) return
    let w = 0, h = 0, raf = 0, last = 0, running = true
    const mouse = { x: -999, y: -999 }
    let nodes: { x: number; y: number; vx: number; vy: number }[] = []
    let rgb = '54,201,242'
    const readColor = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--fx-rgb').trim()
      if (v) rgb = v
    }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      w = innerWidth; h = innerHeight
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.min(55, Math.round((w * h) / 30000))
      nodes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28 }))
    }
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (!running || t - last < 24) return
      last = t
      ctx.clearRect(0, 0, w, h)
      for (const p of nodes) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < 22000) { const f = (1 - d2 / 22000) * .6; p.x += (dx / Math.sqrt(d2 + 1)) * f; p.y += (dy / Math.sqrt(d2 + 1)) * f }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        ctx.fillStyle = `rgba(${rgb},.55)`; ctx.fillRect(a.x - 1, a.y - 1, 2, 2)
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy
          if (d < 19600) { ctx.strokeStyle = `rgba(${rgb},${(1 - d / 19600) * .22})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke() }
        }
        const mx = a.x - mouse.x, my = a.y - mouse.y, md = mx * mx + my * my
        if (md < 32000) { ctx.strokeStyle = `rgba(${rgb},${(1 - md / 32000) * .5})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke() }
      }
    }
    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY }
    const leave = () => { mouse.x = mouse.y = -999 }
    const vis = () => { running = !document.hidden }
    readColor(); resize()
    const mo = new MutationObserver(readColor); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    addEventListener('resize', resize, { passive: true }); addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave); document.addEventListener('visibilitychange', vis)
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); mo.disconnect(); removeEventListener('resize', resize); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', vis) }
  }, [])
  return <canvas ref={ref} className="fx-canvas" aria-hidden="true" />
}

/** One delegated pointer listener: 3D tilt + light spot on `.tilt`, and mouse-driven rotation of `.iso`. */
export function PointerEffects() {
  useEffect(() => {
    if (!fine()) return
    let raf = 0
    let ev: PointerEvent | null = null
    const run = () => {
      raf = 0
      if (!ev) return
      const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>('.tilt')
      if (target) {
        const r = target.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height
        target.style.setProperty('--ry', ((x - .5) * 9).toFixed(2) + 'deg')
        target.style.setProperty('--rx', ((.5 - y) * 7).toFixed(2) + 'deg')
        target.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); target.style.setProperty('--my', (y * 100).toFixed(1) + '%')
      }
      const iso = document.querySelector<HTMLElement>('.iso')
      if (iso) {
        const r = iso.getBoundingClientRect()
        if (r.bottom > 0 && r.top < innerHeight) {
          iso.style.setProperty('--iy', (((ev.clientX / innerWidth) - .5) * 24).toFixed(1) + 'deg')
          iso.style.setProperty('--ix', (((ev.clientY / innerHeight) - .5) * -14).toFixed(1) + 'deg')
        }
      }
    }
    const move = (e: PointerEvent) => { ev = e; if (!raf) raf = requestAnimationFrame(run) }
    const out = (e: PointerEvent) => { const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('.tilt'); if (t) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg') } }
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerout', out, { passive: true })
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerout', out) }
  }, [])
  return null
}
