/**
 * Night-sky background: three parallax layers of twinkling stars (one element each, stars drawn as box-shadows)
 * and a few shooting stars. Deterministic (seeded) so server and client markup match. Layers drift with the page scroll.
 */
function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 } }
function field(count: number, seed: number, spread: number) {
  const r = rng(seed)
  return Array.from({ length: count }, () => `${(r() * 100).toFixed(1)}vw ${(r() * 240).toFixed(1)}vh 0 ${spread}px var(--star)`).join(',')
}
const LAYERS = [
  { n: 100, seed: 11, size: 1, spread: 0, k: 1 },
  { n: 46, seed: 29, size: 2, spread: 0, k: 2 },
  { n: 18, seed: 47, size: 3, spread: 0, k: 3.5 },
]
const METEORS = [
  { top: 6, left: 72, delay: 2, dur: 7 }, { top: 22, left: 95, delay: 9, dur: 9 }, { top: 2, left: 40, delay: 15, dur: 11 }, { top: 30, left: 60, delay: 21, dur: 13 },
]

export default function Starfield() {
  return (
    <>
      {LAYERS.map((l, i) => (
        <s key={i} className="star-layer" style={{ ['--k' as string]: l.k, ['--sz' as string]: `${l.size}px`, boxShadow: field(l.n, l.seed, l.spread), animationDelay: `${-i * 1.7}s` }} />
      ))}
      {METEORS.map((m, i) => <b key={i} className="meteor" style={{ top: `${m.top}%`, left: `${m.left}%`, animationDelay: `${m.delay}s`, animationDuration: `${m.dur}s` }} />)}
    </>
  )
}
