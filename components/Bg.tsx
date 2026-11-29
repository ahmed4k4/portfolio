import { useEffect, useRef } from 'react'

interface P { x: number; y: number; vx: number; vy: number; bx: number; by: number; r: number }

/** Interactive particle network. Cheap by design: batched paths, ~30fps, paused while scrolling/hidden, DPR 1. */
export default function Bg() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced'
    const compact = () => matchMedia('(max-width: 700px)').matches || matchMedia('(pointer: coarse)').matches
    let w = 0, h = 0, raf = 0, last = 0, scrolling = false, st = 0, rt = 0, ps: P[] = []
    const m = { x: -999, y: -999 }
    const colors = () => { const s = getComputedStyle(document.documentElement); return [s.getPropertyValue('--accent').trim() || '#2dd4d4', s.getPropertyValue('--brand').trim() || '#ff4d1a'] }
    let [a, b] = colors()
    const mo = new MutationObserver(() => { const c = colors(); a = c[0]; b = c[1] })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const size = () => {
      w = innerWidth; h = innerHeight; cv.width = w; cv.height = h
      const n = compact() ? 10 : Math.min(58, Math.max(28, Math.round((w * h) / 24000)))
      ps = Array.from({ length: n }, () => { const bx = (Math.random() - .5) * .55, by = (Math.random() - .5) * .55; return { x: Math.random() * w, y: Math.random() * h, vx: bx, vy: by, bx, by, r: Math.random() * 1.4 + .7 } })
    }
    const draw = (now: number) => {
      if (!reduced && !compact()) raf = requestAnimationFrame(draw)
      if (document.hidden || scrolling || now - last < 32) return
      last = now
      for (const p of ps) {
        const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy
        if (d2 < 22500 && d2 > 0) { const d = Math.sqrt(d2); p.vx += (dx / d) * .05; p.vy += (dy / d) * .05 }
        p.vx += (p.bx - p.vx) * .02; p.vy += (p.by - p.vy) * .02
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = w; else if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h; else if (p.y > h) p.y = 0
      }
      ctx.clearRect(0, 0, w, h)
      const lines = [new Path2D(), new Path2D(), new Path2D()], mouse = new Path2D(), dots = new Path2D(), hot = new Path2D()
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i]
        for (let j = i + 1; j < ps.length; j++) {
          const q = ps[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy
          if (d2 < 16900) { const l = lines[d2 < 4225 ? 2 : d2 < 10000 ? 1 : 0]; l.moveTo(p.x, p.y); l.lineTo(q.x, q.y) }
        }
        const mx = p.x - m.x, my = p.y - m.y, near = mx * mx + my * my < 32400
        if (near) { mouse.moveTo(p.x, p.y); mouse.lineTo(m.x, m.y) }
        const t = near ? hot : dots; t.moveTo(p.x + p.r, p.y); t.arc(p.x, p.y, p.r, 0, 6.283)
      }
      ctx.lineWidth = .55; ctx.strokeStyle = a
      ;[.12, .22, .36].forEach((al, i) => { ctx.globalAlpha = al; ctx.stroke(lines[i]) })
      ctx.strokeStyle = b; ctx.globalAlpha = .5; ctx.stroke(mouse)
      ctx.globalAlpha = .85; ctx.fillStyle = a; ctx.fill(dots); ctx.fillStyle = b; ctx.fill(hot)
    }
    const move = (e: PointerEvent) => { if (!compact()) { m.x = e.clientX; m.y = e.clientY } }
    const leave = () => { m.x = m.y = -999 }
    const onScroll = () => { scrolling = true; clearTimeout(st); st = window.setTimeout(() => { scrolling = false }, 90) }
    const resize = () => { clearTimeout(rt); rt = window.setTimeout(() => { cancelAnimationFrame(raf); size(); draw(performance.now()) }, 150) }
    size(); draw(performance.now())
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerleave', leave); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', resize)
    return () => { mo.disconnect(); cancelAnimationFrame(raf); clearTimeout(st); clearTimeout(rt); removeEventListener('pointermove', move); removeEventListener('pointerleave', leave); removeEventListener('scroll', onScroll); removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="bgc" aria-hidden="true" />
}
