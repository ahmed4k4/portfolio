/**
 * Decorative interactive 3D scenes built from CSS 3D transforms (no WebGL, no extra JS bundle).
 * They are server-rendered markup; rotation comes from two CSS variables that the shared pointer / scroll
 * listeners update on every `[data-scene]` element:  --ix / --iy (mouse)  and  --sp (scroll position -1..1).
 * See app/scenes.css.
 */
export type SceneVariant = 'stack' | 'cube' | 'orbit' | 'city' | 'sheets' | 'layers'
export type LayerKind = 'web' | 'embedded' | 'ai' | 'projects' | 'cv'

type Props = {
  variant: SceneVariant
  /** stack: the three layer names; cube: six face labels; sheets: label on the top sheet */
  labels?: string[]
  size?: 'md' | 'sm'
  className?: string
  /** layers: which exploded-layer drawing to show, and the language of its labels */
  kind?: LayerKind
  lang?: 'en' | 'ar'
  /** scroll reveal style; adds the `rv` class */
  reveal?: 'up' | 'zoom' | 'start' | 'end'
}

const CUBE = ['UI', 'API', 'DB', 'IoT', 'AI', 'PCB']
// x, y (grid cell), height (px) – a small isometric "skyline" of projects
const CITY: [number, number, number][] = [[0, 0, 70], [1, 0, 120], [2, 0, 50], [0, 1, 95], [1, 1, 160], [2, 1, 80], [0, 2, 45], [1, 2, 105], [2, 2, 140]]

type Box = [left: number, top: number, width: number, height: number, kind?: 'fill' | 'dash' | 'dot' | 'dotfill']
type Layer = { name: [string, string]; boxes: Box[]; tone?: 'copper' }
const lines = (n: number, top = 22, step = 10): Box[] => Array.from({ length: n }, (_, i): Box => [14, top + i * step, i % 3 === 2 ? 44 : 72, 4, 'fill'])
const nodes = (pts: [number, number][]): Box[] => pts.map(([l, t], i): Box => [l, t, 12, 12, i % 3 === 0 ? 'dotfill' : 'dot'])

// Top layer first. Pure data -> CSS 3D, so each page and section gets a different light-weight drawing (EN / AR labels).
const LAYERS: Record<LayerKind, Layer[]> = {
  web: [
    { name: ['Interface', 'الواجهة'], boxes: [[8, 8, 84, 12], [8, 26, 24, 62, 'fill'], [38, 26, 54, 24], [38, 56, 54, 32, 'fill']] },
    { name: ['API', 'الـAPI'], boxes: [[12, 14, 76, 14, 'dash'], [12, 38, 34, 46], [54, 38, 34, 46, 'fill']] },
    { name: ['Database', 'قاعدة البيانات'], tone: 'copper', boxes: [[16, 16, 28, 28, 'dot'], [56, 16, 28, 28, 'dotfill'], [16, 56, 28, 28, 'dotfill'], [56, 56, 28, 28, 'dot']] },
  ],
  embedded: [
    { name: ['Firmware', 'Firmware'], boxes: [[28, 28, 44, 44, 'fill'], [38, 38, 24, 24], [8, 10, 84, 7, 'dash'], [8, 83, 84, 7, 'dash']] },
    { name: ['Sensors', 'الحساسات'], boxes: [[12, 14, 14, 14, 'dot'], [74, 14, 14, 14, 'dotfill'], [12, 72, 14, 14, 'dotfill'], [74, 72, 14, 14, 'dot'], [30, 44, 40, 10, 'dash']] },
    { name: ['PCB', 'الدائرة'], tone: 'copper', boxes: [[10, 12, 80, 6, 'dash'], [10, 46, 50, 6, 'dash'], [10, 78, 80, 6, 'dash'], [70, 30, 16, 16, 'dot']] },
  ],
  ai: [
    { name: ['Model', 'النموذج'], boxes: nodes([[16, 20], [16, 48], [16, 76], [44, 32], [44, 62], [72, 46]]) },
    { name: ['Data', 'البيانات'], boxes: [[10, 14, 80, 10, 'fill'], [10, 32, 80, 10], [10, 50, 80, 10, 'fill'], [10, 68, 80, 10]] },
    { name: ['Edge device', 'الجهاز'], tone: 'copper', boxes: [[26, 26, 48, 48, 'dash'], [38, 38, 24, 24, 'fill']] },
  ],
  projects: [
    { name: ['Ship', 'التسليم'], boxes: [[10, 10, 38, 34, 'fill'], [52, 10, 38, 34], [10, 52, 38, 34], [52, 52, 38, 34, 'fill']] },
    { name: ['Build', 'التنفيذ'], boxes: [[10, 16, 80, 16, 'fill'], [10, 42, 80, 16], [10, 68, 80, 16, 'fill']] },
    { name: ['Plan', 'التخطيط'], tone: 'copper', boxes: [[14, 14, 72, 8, 'dash'], [14, 36, 52, 8, 'dash'], [14, 58, 62, 8, 'dash'], [14, 80, 40, 8, 'dash']] },
  ],
  cv: [
    { name: ['Experience', 'الخبرات'], boxes: [[12, 10, 30, 14, 'fill'], ...lines(5, 32, 12)] },
    { name: ['Skills', 'المهارات'], boxes: [[12, 12, 24, 10, 'fill'], [40, 12, 24, 10], [68, 12, 20, 10, 'fill'], [12, 30, 30, 10], [46, 30, 24, 10, 'fill'], [12, 48, 22, 10, 'fill'], [38, 48, 32, 10]] },
    { name: ['Education', 'التعليم'], tone: 'copper', boxes: [[12, 12, 40, 14, 'fill'], ...lines(3, 36, 14)] },
  ],
}

function Layers({ kind, lang }: { kind: LayerKind; lang: 'en' | 'ar' }) {
  const z = [160, 80, 0]
  return (
    <div className="iso-scene">
      {LAYERS[kind].map((layer, i) => (
        <div key={layer.name[0]} className={`iso-layer${layer.tone === 'copper' ? ' iso-hw' : ''}`} style={{ ['--z' as string]: `${z[i]}px`, animationDelay: `${-i * 2}s` }}>
          {layer.boxes.map(([l, t, w, h, k], j) => <i key={j} className={k ? `b-${k}` : undefined} style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }} />)}
          <em>{layer.name[lang === 'ar' ? 1 : 0]}</em>
        </div>
      ))}
    </div>
  )
}

function Stack({ labels }: { labels: string[] }) {
  const [ui = 'Interface', fw = 'Firmware', hw = 'Hardware'] = labels
  return (
    <div className="iso-scene">
      <div className="iso-layer iso-hw"><i /><i /><i /><i /><em>{hw}</em></div>
      <div className="iso-layer iso-fw"><i /><i /><i /><i /><em>{fw}</em></div>
      <div className="iso-layer iso-ui"><i /><i /><i /><em>{ui}</em></div>
    </div>
  )
}

function Cube({ labels }: { labels: string[] }) {
  const faces = labels.length >= 6 ? labels : CUBE
  return (
    <div className="cube-tilt"><div className="cube-spin">
      <div className="cube">{faces.slice(0, 6).map((f, i) => <i key={i} className={`cf cf-${i}`}><b>{f}</b></i>)}</div>
      <div className="cube cube-inner">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className={`cf cf-${i}`} />)}</div>
    </div></div>
  )
}

function Orbit() {
  return (
    <>
      <div className="orb-tilt"><div className="orb">
        {[1, 2, 3].map((n) => <div key={n} className={`ring-wrap rw-${n}`}><div className="ring"><span className="sat" /></div></div>)}
      </div></div>
      <span className="orb-core" />
    </>
  )
}

function City() {
  return (
    <div className="city-tilt"><div className="city">
      <i className="plate" />
      {CITY.map(([x, y, h], i) => (
        <div key={i} className="bx" style={{ ['--x' as string]: x, ['--y' as string]: y, ['--h' as string]: `${h}px`, ['--d' as string]: `${-i * 0.55}s` }}>
          <i className="bf t" /><i className="bf n" /><i className="bf s" /><i className="bf w" /><i className="bf e" />
        </div>
      ))}
    </div></div>
  )
}

function Sheets({ label }: { label: string }) {
  return (
    <div className="sheets-tilt"><div className="sheets">
      {[0, 1, 2, 3].map((i) => <div key={i} className="sheet" style={{ ['--i' as string]: i }}>{i === 3 && <><b>{label}</b><u /><u /><u /></>}</div>)}
    </div></div>
  )
}

export default function Scene3D({ variant, labels = [], size = 'md', className = '', reveal, kind = 'web', lang = 'en' }: Props) {
  return (
    <div className={`scene sc-${variant} sc-${size}${reveal ? ' rv' : ''}${className ? ` ${className}` : ''}`} data-scene data-rv={reveal} aria-hidden="true">
      {variant === 'stack' && <Stack labels={labels} />}
      {variant === 'cube' && <Cube labels={labels} />}
      {variant === 'orbit' && <Orbit />}
      {variant === 'city' && <City />}
      {variant === 'layers' && <Layers kind={kind} lang={lang} />}
      {variant === 'sheets' && <Sheets label={labels[0] || 'CV'} />}
    </div>
  )
}
