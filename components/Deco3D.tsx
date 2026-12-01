/**
 * Small decorative CSS-3D objects scattered down the margins of every page (desktop only; hidden on phones / lite mode).
 * A fixed layer behind the content: each object floats on its own, swings across the screen and spins as the page scrolls (--scroll), and leans with the pointer (--ptx).
 */
const ITEMS: { k: 'cube' | 'ring' | 'gem' | 'grid' | 'tri'; x: number; y: number; size: number; depth: number; freq: number; delay: number }[] = [
  { k: 'cube', x: 4, y: 14, size: 70, depth: 1.2, freq: 1, delay: 0 },
  { k: 'ring', x: 90, y: 10, size: 96, depth: 1.8, freq: 1.5, delay: -3 },
  { k: 'gem', x: 12, y: 46, size: 64, depth: .8, freq: 2, delay: -6 },
  { k: 'grid', x: 82, y: 38, size: 130, depth: 1.2, freq: 1, delay: -2 },
  { k: 'tri', x: 3, y: 78, size: 80, depth: 1.5, freq: 1.5, delay: -9 },
  { k: 'cube', x: 93, y: 66, size: 56, depth: .9, freq: 2, delay: -4 },
  { k: 'ring', x: 46, y: 6, size: 70, depth: 1.1, freq: 1, delay: -7 },
  { k: 'gem', x: 70, y: 84, size: 74, depth: 1.5, freq: 1.5, delay: -1 },
  { k: 'tri', x: 30, y: 88, size: 60, depth: .7, freq: 2, delay: -5 },
  { k: 'cube', x: 58, y: 52, size: 48, depth: 2, freq: 1, delay: -8 },
]

export default function Deco3D() {
  return (
    <div className="deco3d" aria-hidden="true">
      {ITEMS.map((d, i) => (
        <span key={i} className={`d3 d3-${d.k}`} style={{ left: `${d.x}vw`, top: `${d.y}vh`, ['--s' as string]: `${d.size}px`, ['--dp' as string]: d.depth, ['--f' as string]: d.freq, ['--dl' as string]: `${d.delay}s` }}>
          <em className="dz"><b>
            {d.k === 'cube' && [0, 1, 2, 3, 4, 5].map((f) => <i key={f} className={`f f${f}`} />)}
            {d.k === 'ring' && <><i className="rg r1" /><i className="rg r2" /><i className="rg r3" /></>}
            {d.k === 'gem' && [0, 1, 2, 3].map((f) => <i key={f} className={`gm gm${f}`} />)}
            {d.k === 'grid' && <i className="plane" />}
            {d.k === 'tri' && [0, 1, 2].map((f) => <i key={f} className={`tr tr${f}`} />)}
          </b></em>
        </span>
      ))}
    </div>
  )
}
