/**
 * Decorative interactive 3D scenes built from CSS 3D transforms (no WebGL, no extra JS bundle).
 * They are server-rendered markup; rotation comes from two CSS variables that the shared pointer / scroll
 * listeners update on every `[data-scene]` element:  --ix / --iy (mouse)  and  --sp (scroll position -1..1).
 * See app/scenes.css.
 */
export type SceneVariant = 'stack' | 'cube' | 'orbit' | 'city' | 'sheets'

type Props = {
  variant: SceneVariant
  /** stack: the three layer names; cube: six face labels; sheets: label on the top sheet */
  labels?: string[]
  size?: 'md' | 'sm'
  className?: string
  /** scroll reveal style; adds the `rv` class */
  reveal?: 'up' | 'zoom' | 'start' | 'end'
}

const CUBE = ['UI', 'API', 'DB', 'IoT', 'AI', 'PCB']
// x, y (grid cell), height (px) – a small isometric "skyline" of projects
const CITY: [number, number, number][] = [[0, 0, 70], [1, 0, 120], [2, 0, 50], [0, 1, 95], [1, 1, 160], [2, 1, 80], [0, 2, 45], [1, 2, 105], [2, 2, 140]]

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

export default function Scene3D({ variant, labels = [], size = 'md', className = '', reveal }: Props) {
  return (
    <div className={`scene sc-${variant} sc-${size}${reveal ? ' rv' : ''}${className ? ` ${className}` : ''}`} data-scene data-rv={reveal} aria-hidden="true">
      {variant === 'stack' && <Stack labels={labels} />}
      {variant === 'cube' && <Cube labels={labels} />}
      {variant === 'orbit' && <Orbit />}
      {variant === 'city' && <City />}
      {variant === 'sheets' && <Sheets label={labels[0] || 'CV'} />}
    </div>
  )
}
