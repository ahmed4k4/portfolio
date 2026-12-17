import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LogOut, ArrowDown, ArrowUp, Briefcase, Copy, Eye, FolderKanban, GraduationCap, Images, FileText, LayoutDashboard, Layers, Link2, Menu, Monitor, Palette, Plus, Save, Search, Smartphone, Sparkles, Tags, Trash2, Trophy, Undo2, Upload, User } from 'lucide-react'
import { Activity } from 'lucide-react'
import Analytics from './Analytics'
import { ContentSchema, content, type Content } from '../../src/core/src'
import { cloud, listFiles, loadContent, removeFile, saveContent, sb, uploadFile, type MediaFile } from './backend'

type J = unknown
type Obj = Record<string, J>
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
const uid = () => Math.random().toString(36).slice(2, 8)
const HUMAN: Record<string, string> = { bg: 'Background (dominant)', surface: 'Cards & panels', text: 'Text', brand: 'Primary color', accent: 'Secondary color', fullPdf: 'Comprehensive CV · PDF', fullDocx: 'Comprehensive CV · Word', webPdf: 'Web CV · PDF', webDocx: 'Web CV · Word', embeddedPdf: 'Embedded CV · PDF', embeddedDocx: 'Embedded CV · Word', gallery: 'Project gallery · WebP images', stage: 'Project stage', categoryId: 'Category', caseStudy: 'Case study', cv: 'CV / Resume file', nickname: 'Navbar display name', photo: 'Profile photo', url: 'URL', seo: 'SEO', mode: 'Default theme mode', blueprint: 'Blueprint details (ruler, title block, traces)', motion: 'Animation level', font: 'Display font', group: 'Link group' }
const label = (k: string) => HUMAN[k] ?? k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
const OPTS: Record<string, string[]> = { status: ['draft', 'published'], stage: ['built', 'prototype', 'in-development'], group: ['personal', 'archai'], font: ['sans', 'serif', 'mono'], motion: ['full', 'reduced'], mode: ['system', 'dark', 'light'] }
const isBi = (v: J): v is { en: string; ar: string } => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === 'ar,en'
const blank = (t: J): J =>
  typeof t === 'string' ? '' : typeof t === 'boolean' ? true : Array.isArray(t) ? [] :
  t && typeof t === 'object' ? Object.fromEntries(Object.entries(t).map(([k, v]) => [k, k === 'id' ? uid() : k === 'status' ? 'draft' : k === 'stage' ? 'built' : k === 'group' ? 'personal' : blank(v)])) : ''
const titleOf = (o: J): string => {
  if (!o || typeof o !== 'object') return String(o ?? '')
  const r = o as Obj
  for (const k of ['title', 'name', 'label', 'role', 'company']) { const v = r[k]; if (typeof v === 'string' && v) return v; if (isBi(v) && v.en) return v.en }
  return typeof r.id === 'string' ? r.id : 'Item'
}
const PRESETS: [string, string, string, string, string, string][] = [
  // name, brand, accent, background, surface, text
  ['Blueprint (original)', '#36C9F2', '#FFAA4C', '#07111D', '#0D1B2C', '#EDF6FF'], ['Brass & Graphite', '#E8B04A', '#5AA9A0', '#0F1115', '#171A20', '#E9E7E1'],
  ['Forest Ink', '#7FD1A0', '#E2B857', '#0C1512', '#13211B', '#E6EEE9'], ['Slate Blue', '#6F9BFF', '#F2A65A', '#0E1320', '#161D2E', '#E8ECF6'], ['Oxide', '#E5714C', '#8FB8C9', '#14100F', '#1E1816', '#F0E9E4'],
  ['Midnight Violet', '#A78BFA', '#22D3EE', '#0B0A14', '#14122A', '#EEEBFF'], ['Emerald Night', '#34D399', '#FBBF24', '#06130F', '#0C211A', '#E5F7EE'], ['Crimson Noir', '#FB7185', '#FDBA74', '#120A0C', '#1E1114', '#F8E9EB'],
  ['Ocean Teal', '#2DD4BF', '#F472B6', '#06161A', '#0C262C', '#E3F6F7'], ['Sunset Amber', '#FB923C', '#A78BFA', '#150D07', '#241710', '#FBEFE3'], ['Cyber Lime', '#A3E635', '#38BDF8', '#0B1005', '#141C0A', '#F0F7E2'],
  ['Rose Quartz', '#F472B6', '#60A5FA', '#140A12', '#221421', '#FBE9F4'], ['Arctic Steel', '#7DD3FC', '#FCA5A5', '#0A0F14', '#121A22', '#E8F1F8'], ['Pure Mono', '#FFFFFF', '#9CA3AF', '#050505', '#111111', '#F5F5F5'],
  ['Paper Light', '#0F766E', '#C2410C', '#F7F6F2', '#FFFFFF', '#14211F'], ['Sky Light', '#2563EB', '#EA580C', '#F4F8FF', '#FFFFFF', '#0F1A2E'], ['Sand Light', '#B45309', '#0E7490', '#FAF5EC', '#FFFFFF', '#2A2118'], ['Mint Light', '#059669', '#7C3AED', '#F2FBF7', '#FFFFFF', '#10261D'],
]
const isLight = (hex: string) => { const n = parseInt(hex.replace('#', ''), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 140 }

async function toWebp(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file); const k = Math.min(1, 1400 / bmp.width)
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k)
  cv.getContext('2d')!.drawImage(bmp, 0, 0, cv.width, cv.height)
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('Could not compress image'))), 'image/webp', 0.82))
}
async function upload(file: File): Promise<string> {
  let blob: Blob = file, name = file.name
  const token = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)
  if (/^image\/(png|jpe?g|webp)$/.test(file.type)) { blob = await toWebp(file); name = name.replace(/\.[^.]+$/, '') + '.webp' }
  const safeName = name.replace(/[^\w.-]+/g, '-').replace(/-+/g, '-')
  return uploadFile(blob, `${Date.now()}-${token}-${safeName}`)
}
const listMedia = (): Promise<MediaFile[]> => listFiles()
const abs = (u: string) => (u.startsWith('/') ? SITE + u : u)

function Media({ k, v, on }: { k: string; v: string; on: (v: string) => void }) {
  const [files, setFiles] = useState<MediaFile[]>([]); const [msg, setMsg] = useState(''); const input = useRef<HTMLInputElement>(null)
  const isCv = k === 'cv' || /^(full|web|embedded)(Pdf|Docx)$/.test(k)
  const isDocx = /Docx$/.test(k)
  useEffect(() => { void listMedia().then(setFiles) }, [])
  const pick = async (f?: File) => {
    if (!f) return
    setMsg('Uploading…')
    try { const u = await upload(f); on(u); setMsg('Uploaded'); setFiles(await listMedia()) } catch (e) { setMsg(e instanceof Error ? e.message : 'Upload failed (dev server only)') }
  }
  const matching = files.filter((f) => (isCv ? (isDocx ? /\.docx$/i.test(f.name) : /\.pdf$/i.test(f.name)) : /\.webp$/i.test(f.name)))
  return (
    <div className="field wide"><span className="lbl">{label(k)}</span>
      <div className="media">
        {!isCv && (v ? <img src={abs(v)} alt="" /> : <div className="ph">No image</div>)}
        {isCv && <a href={v ? abs(v) : undefined} target="_blank" rel="noreferrer" className="pdf">{v ? 'Open current file ↗' : 'No file'}</a>}
        <div className="grow">
          <input value={v} placeholder={isCv ? (isDocx ? '/cv/resume.docx' : '/cv/resume.pdf') : '/uploads/image.webp'} onChange={(e) => on(e.target.value)} />
          <div className="row2">
            <button type="button" onClick={() => input.current?.click()}><Upload size={15} /> Upload {isCv ? (isDocx ? 'Word file' : 'PDF') : 'WebP image'}</button>
            <select value="" onChange={(e) => e.target.value && on(e.target.value)} aria-label="Choose from library"><option value="">Choose from library…</option>{matching.map((f) => <option key={f.name} value={f.url}>{f.name}</option>)}</select>
            <span className="hint">{msg}</span>
          </div>
          <input ref={input} type="file" hidden accept={isCv ? (isDocx ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf') : 'image/png,image/jpeg,image/webp'} onChange={(e) => void pick(e.target.files?.[0])} />
        </div>
      </div>
    </div>
  )
}


function GalleryManager({ value, onChange }: { value: string[]; onChange: (next: string[]) => void }) {
  const [msg, setMsg] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const pick = async (files: FileList | null) => {
    if (!files?.length) return
    const next = [...value]
    for (const file of Array.from(files)) {
      try { setMsg(`Compressing ${file.name} to WebP…`); const url = await upload(file); next.push(url); onChange([...next]); setMsg(`${next.length} image(s) attached`) }
      catch (error) { setMsg(error instanceof Error ? error.message : 'Upload failed') }
    }
    if (input.current) input.current.value = ''
  }
  return <div className="field wide"><span className="lbl">Project gallery <small>Upload multiple images; PNG/JPEG are converted to WebP before storage.</small></span>
    <div className="gallery-manager">
      {value.map((url, index) => <div className="gallery-item" key={`${url}-${index}`}><img src={abs(url)} alt={`Project image ${index + 1}`} loading="lazy"/><span>{index + 1}</span><button type="button" className="danger" aria-label="Remove image" onClick={() => onChange(value.filter((_, i) => i !== index))}><Trash2 size={14}/></button></div>)}
      <button type="button" className="gallery-add" onClick={() => input.current?.click()}><Upload size={16}/> Add images</button>
      <input ref={input} type="file" hidden multiple accept="image/png,image/jpeg,image/webp" onChange={(event) => void pick(event.target.files)}/>
    </div><span className="hint">{msg || `${value.length} image(s) attached`}</span></div>
}

function Tags_({ k, v, on }: { k: string; v: string[]; on: (v: string[]) => void }) {
  const [raw, setRaw] = useState(v.join(', '))
  return <label className="field"><span className="lbl">{label(k)} <small>comma separated</small></span><input value={raw} onChange={(e) => setRaw(e.target.value)} onBlur={() => on(raw.split(',').map((s) => s.trim()).filter(Boolean))} /></label>
}

function Node({ k, v, on, cats, proto }: { k: string; v: J; on: (v: J) => void; cats: string[]; proto?: J }): ReactNode {
  if (k === 'id') return null
  if (typeof v === 'string') {
    if (k === 'photo' || k === 'cv' || /^(full|web|embedded)(Pdf|Docx)$/.test(k)) return <Media k={k} v={v} on={on} />
    if (OPTS[k] || k === 'categoryId') return <label className="field"><span className="lbl">{label(k)}</span><select value={v} onChange={(e) => on(e.target.value)}>{(k === 'categoryId' ? cats : OPTS[k]).map((o) => <option key={o}>{o}</option>)}</select></label>
    if (['brand', 'accent', 'bg', 'surface', 'text'].includes(k)) return <label className="field"><span className="lbl">{label(k)}</span><span className="color"><input type="color" value={v} onChange={(e) => on(e.target.value)} /><input value={v} onChange={(e) => on(e.target.value)} spellCheck={false} /></span></label>
    if (v.length > 70 || /bio|summary|problem|solution|architecture|result|description/.test(k)) return <label className="field wide"><span className="lbl">{label(k)}</span><textarea rows={3} value={v} onChange={(e) => on(e.target.value)} /></label>
    return <label className="field"><span className="lbl">{label(k)}</span><input value={v} onChange={(e) => on(e.target.value)} /></label>
  }
  if (typeof v === 'boolean') return <label className="field switch"><input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} /><i /><span>{label(k)}</span></label>
  if (isBi(v)) {
    const long = v.en.length > 70 || v.ar.length > 70 || /bio|summary|problem|solution|architecture|result|description/.test(k), T = long ? 'textarea' : 'input'
    return <div className="field wide"><span className="lbl">{label(k)}</span><div className="bi"><div><em>EN</em><T value={v.en} onChange={(e: { target: { value: string } }) => on({ ...v, en: e.target.value })} /></div><div><em>AR</em><T dir="rtl" value={v.ar} onChange={(e: { target: { value: string } }) => on({ ...v, ar: e.target.value })} /></div></div></div>
  }
  if (Array.isArray(v)) {
    if (k === 'gallery') return <GalleryManager value={v.filter((x): x is string => typeof x === 'string')} onChange={on} />
    if (v.every((x) => typeof x === 'string') && (k === 'tags' || v.length > 0)) return <Tags_ k={k} v={v as string[]} on={on} />
    const p = v[0] ?? proto ?? ''
    const move = (i: number, d: number) => { const n = [...v]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; on(n) }
    return (
      <div className="list wide">
        {v.map((x, i) => (
          <details key={(x as Obj)?.id as string ?? i} className="item" open={v.length <= 2}>
            <summary><b>{titleOf(x) || `Item ${i + 1}`}</b>
              <span className="acts" onClick={(e) => { e.preventDefault(); e.stopPropagation() }}>
                <button type="button" title="Move up" onClick={() => move(i, -1)}><ArrowUp size={14} /></button><button type="button" title="Move down" onClick={() => move(i, 1)}><ArrowDown size={14} /></button>
                <button type="button" title="Duplicate" onClick={() => { const c = structuredClone(x) as Obj; if (c && typeof c === 'object' && 'id' in c) c.id = uid(); on([...v.slice(0, i + 1), c, ...v.slice(i + 1)]) }}><Copy size={14} /></button>
                <button type="button" className="danger" title="Delete" onClick={() => { if (confirm('Delete this item?')) on(v.filter((_, j) => j !== i)) }}><Trash2 size={14} /></button>
              </span></summary>
            <div className="grid"><Node k={`${k}[${i}]`} v={x} on={(nx) => on(v.map((y, j) => (j === i ? nx : y)))} cats={cats} /></div>
          </details>
        ))}
        {v.length === 0 && <p className="empty">Nothing here yet.</p>}
        <button type="button" className="add" onClick={() => on([...v, blank(p)])}><Plus size={15} /> Add {label(k).toLowerCase().replace(/s$/, '')}</button>
      </div>
    )
  }
  if (v && typeof v === 'object') {
    const o = v as Obj
    const inner = Object.entries(o).map(([kk, vv]) => <Node key={kk} k={kk} v={vv} on={(nv) => on({ ...o, [kk]: nv })} cats={cats} />)
    return /^[a-z]+\[\d+\]$/.test(k) ? <>{inner}</> : <details className="item wide" open><summary><b>{label(k)}</b></summary><div className="grid">{inner}</div></details>
  }
  return null
}

function MediaLib() {
  const [files, setFiles] = useState<MediaFile[]>([]); const [msg, setMsg] = useState(''); const input = useRef<HTMLInputElement>(null)
  const refresh = async () => setFiles(await listMedia())
  useEffect(() => { void refresh() }, [])
  return (
    <div className="card">
      <div className="row2"><button type="button" className="primary" onClick={() => input.current?.click()}><Upload size={15} /> Upload files</button><span className="hint">{msg || 'Images are compressed to WebP (max 1400px). PDF/DOCX files up to 20MB.'}</span></div>
      <input ref={input} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={async (e) => { for (const f of Array.from(e.target.files ?? [])) { try { setMsg(`Uploading ${f.name}…`); await upload(f); setMsg('Done') } catch (er) { setMsg(er instanceof Error ? er.message : 'Failed (dev server only)') } } await refresh() }} />
      {files.length === 0 && <p className="empty">No files yet.</p>}
      <div className="files">{files.map((f) => (
        <div key={f.name} className="file">{/\.(pdf|docx)$/i.test(f.name) ? <div className="ph">{f.name.toLowerCase().endsWith('.docx') ? 'DOCX' : 'PDF'}</div> : <img src={abs(f.url)} alt="" loading="lazy" />}
          <b title={f.name}>{f.name}</b><small>{f.url} · {(f.size / 1024).toFixed(0)} KB</small>
          <button type="button" className="danger" onClick={async () => { if (confirm(`Delete ${f.name}?`)) { await removeFile(f.name); await refresh() } }}><Trash2 size={14} /> Delete</button></div>
      ))}</div>
    </div>
  )
}

function Preview({ d }: { d: Content }) {
  const ref = useRef<HTMLIFrameElement>(null); const [lang, setLang] = useState('en'); const [mob, setMob] = useState(false)
  const send = () => ref.current?.contentWindow?.postMessage({ type: 'preview', content: d }, new URL(SITE).origin)
  useEffect(() => { const t = setTimeout(send, 200); return () => clearTimeout(t) }, [d]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="preview">
      <div className="ptools"><button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button><button type="button" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>AR</button><i />
        <button type="button" aria-pressed={!mob} onClick={() => setMob(false)} title="Desktop"><Monitor size={14} /></button><button type="button" aria-pressed={mob} onClick={() => setMob(true)} title="Mobile"><Smartphone size={14} /></button></div>
      <div className="pframe"><iframe ref={ref} key={lang} title="Live preview" src={`${SITE}/preview/${lang}`} onLoad={send} style={{ width: mob ? 390 : '100%' }} /></div>
    </div>
  )
}

const SECTIONS: { id: string; label: string; icon: ReactNode; key?: keyof Content; group: string; hint?: string }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} />, group: '' },
  { id: 'analytics', label: 'Analytics', icon: <Activity size={17} />, group: 'Insights', hint: 'Privacy-first visitor statistics: traffic, pages, CV downloads, sources, journeys, funnels and exports.' },
  { id: 'identity', label: 'Profile & About', icon: <User size={17} />, key: 'identity', group: 'Site', hint: 'Navbar display name (nickname), name, role, bio, photo, CV and contact email.' },
  { id: 'theme', label: 'Theme Studio', icon: <Palette size={17} />, key: 'theme', group: 'Site', hint: 'Five site colors (background, surface, text, primary, secondary), default mode, font and motion level.' },
  { id: 'seo', label: 'SEO', icon: <Search size={17} />, key: 'seo', group: 'Site', hint: 'Page title and description used by search engines.' },
  { id: 'nav', label: 'Sections & Navigation', icon: <Menu size={17} />, key: 'nav', group: 'Site', hint: 'Order, rename and show/hide the sections of the site.' },
  { id: 'links', label: 'Links & Social', icon: <Link2 size={17} />, key: 'links', group: 'Site', hint: 'Shown in the footer, split between you and Archai.' },
  { id: 'skills', label: 'Skills', icon: <Sparkles size={17} />, key: 'skills', group: 'Content' },
  { id: 'experience', label: 'Experience', icon: <Briefcase size={17} />, key: 'experience', group: 'Content' },
  { id: 'education', label: 'Education', icon: <GraduationCap size={17} />, key: 'education', group: 'Content' },
  { id: 'services', label: 'Services', icon: <Layers size={17} />, key: 'services', group: 'Content' },
  { id: 'achievements', label: 'Achievements', icon: <Trophy size={17} />, key: 'achievements', group: 'Content' },
  { id: 'categories', label: 'Categories', icon: <Tags size={17} />, key: 'categories', group: 'Content', hint: 'Project categories (used by the Work filters).' },
  { id: 'cvFiles', label: 'CV Library & Downloads', icon: <FileText size={17} />, key: 'cvFiles', group: 'Assets', hint: 'Update PDF and Word files for all three CV versions. Files are stored in Supabase Storage when cloud mode is enabled.' },
  { id: 'projects', label: 'Projects & Case Studies', icon: <FolderKanban size={17} />, key: 'projects', group: 'Content', hint: 'Draft projects are hidden from the site. Stage distinguishes built work, prototypes and active development.' },
  { id: 'roadmap', label: 'Planned Engineering Projects', icon: <Sparkles size={17} />, key: 'roadmap', group: 'Content', hint: 'Advanced project proposals, kept separate from completed work.' },
  { id: 'media', label: 'Media Library', icon: <Images size={17} />, group: 'Assets' },
]

function Studio({ initial, onSignOut }: { initial: Content; onSignOut?: () => void }) {
  const [d, setD] = useState<Content>(() => structuredClone(initial))
  const [saved, setSaved] = useState(() => JSON.stringify(initial))
  const [tab, setTab] = useState('overview'); const [split, setSplit] = useState(false); const [msg, setMsg] = useState(''); const [nav, setNav] = useState(false)
  const sec = SECTIONS.find((s) => s.id === tab)!
  const dirty = JSON.stringify(d) !== saved
  const parsed = useMemo(() => ContentSchema.safeParse(d), [d])
  const issues = parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join(' › ')}: ${i.message}`)
  const cats = d.categories.map((c) => c.id)
  useEffect(() => { const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault() }; addEventListener('beforeunload', h); return () => removeEventListener('beforeunload', h) }, [dirty])

  async function save(publish: boolean) {
    setMsg('Saving…')
    const err = await saveContent(d, publish)
    if (err) { setMsg(`Not saved: ${err}`); return }
    setSaved(JSON.stringify(d)); setMsg(publish ? 'Published — the site shows these changes' : 'Draft saved (not public yet)')
  }
  const pub = d.projects.filter((p) => p.status === 'published').length
  const groups = ['', 'Insights', 'Site', 'Content', 'Assets']

  return (
    <div className={`shell${split ? ' split' : ''}`}>
      <aside className={nav ? 'open' : ''}>
        <div className="brand"><i /> Studio</div>
        {groups.map((g) => <div key={g} className="grp">{g && <small>{g}</small>}{SECTIONS.filter((s) => s.group === g).map((s) => <button type="button" key={s.id} aria-current={tab === s.id} onClick={() => { setTab(s.id); setNav(false) }}>{s.icon}{s.label}</button>)}</div>)}
      </aside>
      <main>
        <header className="top">
          <button type="button" className="burger" onClick={() => setNav(!nav)} aria-label="Menu"><Menu size={18} /></button>
          <div className="ttl"><h1>{sec.label}</h1>{sec.hint && <p>{sec.hint}</p>}</div>
          {tab !== 'analytics' && <><span className={`chip ${issues.length ? 'bad' : dirty ? 'warn' : 'ok'}`}>{issues.length ? `${issues.length} issue${issues.length > 1 ? 's' : ''}` : dirty ? 'Unsaved changes' : 'All saved'}</span>
          <button type="button" aria-pressed={split} onClick={() => setSplit(!split)}><Eye size={15} /> Live preview</button>
          <button type="button" disabled={!dirty} onClick={() => { setD(JSON.parse(saved) as Content); setMsg('') }}><Undo2 size={15} /> Discard</button>
          {cloud && <button type="button" disabled={!dirty || issues.length > 0} onClick={() => void save(false)}><Save size={15} /> Save draft</button>}
          <button type="button" className="primary" disabled={(!dirty && !cloud) || issues.length > 0} onClick={() => void save(true)}><Save size={15} /> {cloud ? 'Publish' : 'Save & publish'}</button></>}
          {onSignOut && <button type="button" onClick={onSignOut} title="Sign out"><LogOut size={15} /></button>}
        </header>
        {msg && <div className="toast" role="status">{msg}</div>}
        {issues.length > 0 && <div className="errs" role="alert"><b>Fix before saving:</b><ul>{issues.slice(0, 5).map((i) => <li key={i}>{i}</li>)}</ul></div>}
        <div className="body">
          <div className="editor">
            {tab === 'overview' && (
              <div className="cards">
                {[['Published projects', pub], ['Draft projects', d.projects.length - pub], ['Categories', d.categories.length], ['Skills', d.skills.length], ['Experience', d.experience.length], ['Links', d.links.length]].map(([l, n]) => <div className="stat" key={l as string}><b>{n}</b><span>{l}</span></div>)}
                <div className="card wide"><h3>How it works</h3><p>Everything on the site comes from this content: edit any section on the left, watch it in <b>Live preview</b>, then <b>Save &amp; publish</b>. Profile photo and CV are managed in <b>Profile &amp; About</b> (upload or pick from the Media Library).</p></div>
              </div>
            )}
            {tab === 'analytics' && <Analytics />}
            {tab === 'media' && <MediaLib />}
            {tab === 'theme' && <div className="card"><div className="row2"><span className="lbl">Quick palettes</span>{PRESETS.map(([n, b, ac, bg, sf, tx]) => <button type="button" key={n} onClick={() => setD((x) => ({ ...x, theme: { ...x.theme, brand: b, accent: ac, bg, surface: sf, text: tx, mode: isLight(bg) ? 'light' : 'dark' } }))}><i className="sw" style={{ background: bg }} /><i className="sw" style={{ background: b }} /><i className="sw" style={{ background: ac }} />{n}</button>)}</div></div>}
            {sec.key && <div className="card"><div className="grid"><Node k={sec.key} v={d[sec.key]} cats={cats} proto={(content as unknown as Record<string, J>)[sec.key] instanceof Array ? ((content as unknown as Record<string, J[]>)[sec.key][0]) : undefined} on={(v) => setD((s) => ({ ...s, [sec.key as string]: v }) as Content)} /></div></div>}
          </div>
          {split && tab !== 'analytics' && <Preview d={d} />}
        </div>
      </main>
    </div>
  )
}

export default function App() {
  const [state, setState] = useState<'loading' | 'login' | 'noadmin' | 'ready' | 'config'>(cloud ? 'loading' : 'config')
  const [init, setInit] = useState<Content | null>(cloud ? null : content)
  const [err, setErr] = useState(''); const [adminUserId, setAdminUserId] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [busy, setBusy] = useState(false)
  const check = async () => {
    if (!sb) return
    setErr('')
    try {
      const { data, error: sessionError } = await sb.auth.getSession()
      if (sessionError) throw sessionError
      if (!data.session) { setAdminUserId(''); setState('login'); return }
      const userId = data.session.user.id
      setAdminUserId(userId)
      const a = await sb.from('site_admins').select('user_id').eq('user_id', userId).maybeSingle()
      if (a.error) { setErr(`Could not check site_admins: ${a.error.message}. Ensure migrations 0001, 0003 and 0007 have been applied.`); setState('noadmin'); return }
      if (!a.data) { setState('noadmin'); return }
      setInit(await loadContent()); setState('ready')
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to verify the administrator session.')
      setState('login')
    }
  }
  useEffect(() => { if (cloud) void check() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (state === 'ready' && init) return <Studio initial={init} onSignOut={sb ? () => { void sb?.auth.signOut().then(() => { setInit(null); setState('login') }) } : undefined} />
  if (state === 'loading') return <div className="login"><p>Loading…</p></div>
  if (state === 'config') return (
    <div className="login"><div className="card"><h1>Studio setup required</h1><p>Configure the Supabase project URL and publishable key to enable secure sign-in and cloud content editing. The public portfolio remains available using its bundled content.</p></div></div>
  )
  if (state === 'noadmin') {
    const sql = adminUserId ? `insert into public.site_admins (user_id) values ('${adminUserId}'::uuid) on conflict (user_id) do nothing;` : ''
    return <div className="login"><div className="card admin-help"><h1>Admin access required</h1><p>This account is authenticated, but its Auth UUID is not present in <code>public.site_admins</code>. Copy the exact SQL below and run it in Supabase → SQL Editor for the same project configured in this deployment. Then press Check access again.</p>
      <label className="field"><span className="lbl">Signed-in Auth UUID</span><input readOnly value={adminUserId} /></label>
      <pre className="admin-sql">{sql || '-- Sign in again to load your Auth user UUID.'}</pre>
      <div className="row2"><button type="button" className="primary" disabled={!sql} onClick={() => { void navigator.clipboard.writeText(sql).then(() => setErr('SQL copied. Run it in the SQL Editor of this exact Supabase project.')).catch(() => setErr('Clipboard permission was denied. Select and copy the SQL above manually.')) }}> <Copy size={15}/> Copy SQL</button><button type="button" onClick={() => void check()}>Check access again</button><button type="button" onClick={() => void sb!.auth.signOut().then(() => { setAdminUserId(''); setState('login') })}>Sign out</button></div>
      {err && <div className="errs">{err}</div>}
      <p className="hint">Do not add the UUID to a different Supabase project. The portfolio editor intentionally does not grant admin access from the browser.</p>
    </div></div>
  }
  return (
    <div className="login">
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(''); const r = await sb!.auth.signInWithPassword({ email, password: pw }); setBusy(false); if (r.error) setErr(r.error.message); else void check() }}>
        <h1>Studio</h1><p>Sign in to manage your portfolio.</p>
        {err && <div className="errs" role="alert">{err}</div>}
        <label className="field"><span className="lbl">Email</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
        <label className="field"><span className="lbl">Password</span><input type="password" required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
        <button type="submit" className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}
