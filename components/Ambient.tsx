'use client'
import { useEffect, useRef, useState } from 'react'

const fine = () => matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)').matches
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Interactive node network behind the whole site. Desktop only, 30 fps cap, paused when the tab is hidden. */
function NetworkBackground() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current; const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let w = 0, h = 0, raf = 0, last = 0, running = true
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    const mouse = { x: -9999, y: -9999 }
    let nodes: { x: number; y: number; vx: number; vy: number }[] = []
    let line = '#888', dot = '#888'
    const readColors = () => { const cs = getComputedStyle(document.documentElement); line = cs.getPropertyValue('--text').trim() || '#888'; dot = cs.getPropertyValue('--signal').trim() || '#e8b04a' }
    const resize = () => {
      w = innerWidth; h = innerHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.min(64, Math.round((w * h) / 26000))
      nodes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }))
    }
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (!running || t - last < 33) return
      last = t; ctx.clearRect(0, 0, w, h)
      for (const p of nodes) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < 14000 && d2 > 1) { const f = 1.6 / Math.sqrt(d2); p.vx += dx * f * .02; p.vy += dy * f * .02 }
        p.vx *= .985; p.vy *= .985; if (Math.abs(p.vx) < .06) p.vx += (Math.random() - .5) * .02; if (Math.abs(p.vy) < .06) p.vy += (Math.random() - .5) * .02
        p.x += p.vx; p.y += p.vy
        if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20
        if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20
      }
      ctx.lineWidth = 1; ctx.strokeStyle = line
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy
        if (d2 < 19600) { ctx.globalAlpha = (1 - d2 / 19600) * .16; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke() }
      }
      ctx.strokeStyle = dot; ctx.fillStyle = dot
      for (const p of nodes) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < 32000) { ctx.globalAlpha = (1 - d2 / 32000) * .55; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke() }
        ctx.globalAlpha = .45; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill()
      }
    }
    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY }
    const leave = () => { mouse.x = mouse.y = -9999 }
    const vis = () => { running = !document.hidden }
    let rt = 0; const onResize = () => { clearTimeout(rt); rt = window.setTimeout(resize, 200) }
    const mo = new MutationObserver(readColors); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    readColors(); resize(); raf = requestAnimationFrame(frame)
    addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave); addEventListener('resize', onResize, { passive: true }); document.addEventListener('visibilitychange', vis)
    return () => { cancelAnimationFrame(raf); mo.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', vis) }
  }, [])
  return <canvas ref={ref} className="ambient" aria-hidden="true" />
}

/** Card spotlight + 3D tilt, driven by a single delegated listener (no per-card handlers). */
function CardInteractions() {
  useEffect(() => {
    let raf = 0, el: HTMLElement | null = null
    const apply = (e: PointerEvent) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>('.card')
      if (el && el !== card) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry') }
      el = card ?? null
      if (!card) return
      const r = card.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top
      card.style.setProperty('--mx', `${x}px`); card.style.setProperty('--my', `${y}px`)
      if (card.classList.contains('tilt')) { card.style.setProperty('--ry', `${((x / r.width) - .5) * 7}deg`); card.style.setProperty('--rx', `${((y / r.height) - .5) * -7}deg`) }
    }
    const move = (e: PointerEvent) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => apply(e)) }
    const leave = () => { el?.style.removeProperty('--rx'); el?.style.removeProperty('--ry'); el = null }
    document.addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave)
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [])
  return null
}

/** Mounts desktop-only effects after first paint so phones never download or run them. */
export function Ambient() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (calm() || !fine()) return
    const start = () => setOn(true)
    type Idle = { requestIdleCallback?: (cb: () => void, o: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void }
    const w = window as unknown as Idle
    const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 600)
    return () => { if (w.cancelIdleCallback) w.cancelIdleCallback(id); else window.clearTimeout(id) }
  }, [])
  return on ? <><NetworkBackground /><CardInteractions /></> : null
}

/** Small interactive 3D microcontroller built from CSS 3D transforms: follows the pointer, spins on click. */
export function HeroChip() {
  const root = useRef<HTMLDivElement>(null)
  const [spin, setSpin] = useState(false)
  useEffect(() => {
    const el = root.current
    if (!el || calm() || !fine()) return
    let raf = 0
    const move = (e: PointerEvent) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { el.style.setProperty('--px', String(e.clientX / innerWidth - .5)); el.style.setProperty('--py', String(e.clientY / innerHeight - .5)) }) }
    addEventListener('pointermove', move, { passive: true })
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
  const pins = Array.from({ length: 7 })
  return (
    <div ref={root} className={`chip3d${spin ? ' is-spin' : ''}`} onClick={() => setSpin(true)} onAnimationEnd={(e) => { if (e.animationName === 'chipflip') setSpin(false) }} aria-hidden="true">
      <div className="chip-tilt"><div className="chip-float"><div className="chip-body">
        <i className="chip-board" />
        {['n', 's', 'e', 'w'].map((side) => <span key={side} className={`pins pins-${side}`}>{pins.map((_, i) => <b key={i} />)}</span>)}
        <i className="face f-top"><em>A4</em></i><i className="face f-bottom" />
        <i className="face f-n" /><i className="face f-s" /><i className="face f-e" /><i className="face f-w" />
      </div></div></div>
    </div>
  )
}
