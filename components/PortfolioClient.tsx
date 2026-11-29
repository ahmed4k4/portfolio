import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { ArrowUpRight, Download, Languages, MessageCircle, Mail, Moon, Sun } from 'lucide-react'
import Bg from './Bg'
import GitHubStats from './GitHubStats'
import { fetchPublished } from '../lib/remote'
import { Briefcase, GraduationCap, GROUP_ICON, LinkIcon, SERVICE_ICON, Sparkles } from './icons'
import { content, ContentSchema, tr, themeCss, dirOf, type Content, type I18n, type Lang, type Project } from '../src/core/src'

const T = {
  en: { all: 'All', open: 'View case study', visit: 'Visit', back: '← Back', empty: 'No projects here yet.', cv: 'Download CV', mail: 'Email me', problem: 'Problem', solution: 'Solution', role: 'My role', architecture: 'Architecture', result: 'Result', stack: 'Stack', planned: 'Planned / R&D', focus: 'Engineering focus', deliverables: 'Target deliverables', level: 'Difficulty', built: 'Built', prototype: 'Prototype', development: 'In development' },
  ar: { all: 'الكل', open: 'عرض دراسة الحالة', visit: 'زيارة', back: '→ رجوع', empty: 'لا توجد مشاريع هنا بعد.', cv: 'تحميل السيرة الذاتية', mail: 'راسلني', problem: 'المشكلة', solution: 'الحل', role: 'دوري', architecture: 'المعمارية', result: 'النتيجة', stack: 'التقنيات', planned: 'مخطط / بحث وتطوير', focus: 'محاور التنفيذ', deliverables: 'المخرجات المستهدفة', level: 'مستوى التحدي', built: 'منفذ', prototype: 'نموذج أولي', development: 'قيد التطوير' },
}
const initialMode = (): 'dark' | 'light' => 'dark'
const parse = () => {
  if (typeof window === 'undefined') return { lang: 'en' as Lang, project: undefined as string | undefined }
  const [l, w, id] = window.location.pathname.split('/').filter(Boolean)
  return { lang: (l === 'ar' ? 'ar' : 'en') as Lang, project: w === 'work' ? id : undefined }
}
function Count({ to }: { to: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf = 0; const t0 = performance.now()
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1600); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{n}</>
}
const Trace = () => (
  <svg className="trace" viewBox="0 0 1200 28" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 14H300L326 4H700L726 24H1200" vectorEffect="non-scaling-stroke" /><circle cx="326" cy="4" r="3" /><circle cx="726" cy="24" r="3" />
  </svg>
)
const S = { en: ['Projects', 'Technologies', 'Roles'], ar: ['مشاريع', 'تقنيات', 'أدوار'] }
function Chrome() {
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return
    if (matchMedia('(pointer: coarse)').matches) return
    const r = document.documentElement
    const dot = document.getElementById('cur'), glow = document.getElementById('glow'), prog = document.getElementById('prog')
    let ticking = false, moving = false, px = 0, py = 0
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => { ticking = false; if (prog) prog.style.transform = `scaleX(${scrollY / Math.max(1, r.scrollHeight - innerHeight)})` })
    }
    const onMove = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY
      if (moving) return
      moving = true
      requestAnimationFrame(() => {
        moving = false
        if (dot) { dot.style.transform = `translate3d(${px}px,${py}px,0)`; dot.classList.add('on') }
        if (glow) glow.style.transform = `translate3d(${px}px,${py}px,0)`
      })
    }
    const over = (e: PointerEvent) => dot?.classList.toggle('hov', !!(e.target as Element).closest?.('a,button'))
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('pointermove', onMove, { passive: true }); addEventListener('pointerover', over, { passive: true }); onScroll()
    return () => { removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove); removeEventListener('pointerover', over) }
  }, [])
  return <><Bg /><div className="bgrid" aria-hidden="true" /><div id="glow" className="glow" aria-hidden="true" /><div id="prog" className="prog" aria-hidden="true" /><div id="cur" aria-hidden="true"><i /></div></>
}
/** Terminal-style typing of the hero name: one line per word, caret follows, blinks when done. */
function Typed({ text }: { text: string }) {
  const refs = useRef<(HTMLSpanElement | null)[]>([])
  const root = useRef<HTMLHeadingElement>(null)
  const words = text.split(' ')
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced'
    const set = (i: number, v: string) => { const el = refs.current[i]; if (el) el.textContent = v }
    const mark = (i: number) => root.current?.querySelectorAll('.ln').forEach((el, j) => el.classList.toggle('cur', j === i))
    if (still) { words.forEach((wd, i) => set(i, wd)); mark(words.length - 1); return }
    words.forEach((_, i) => set(i, ''))
    let li = 0, ci = 0, t = 0
    const tick = () => {
      mark(li)
      if (li >= words.length) return
      ci++; set(li, words[li].slice(0, ci))
      if (ci >= words[li].length) { li++; ci = 0; if (li >= words.length) { mark(words.length - 1); root.current?.classList.add('done'); return } t = window.setTimeout(tick, 260) }
      else t = window.setTimeout(tick, 70 + Math.random() * 55)
    }
    t = window.setTimeout(tick, 450)
    return () => clearTimeout(t)
  }, [text]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <h1 className="mega" ref={root} aria-label={text}>
      {words.map((word, i) => <span className="ln" key={i} aria-hidden="true"><span ref={(el) => { refs.current[i] = el }}>{word}</span><i className="caret" /></span>)}
    </h1>
  )
}
const Sec = ({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) => (
  <section id={id} className="sec"><Trace /><h2><small>{String(n).padStart(2, '0')}</small>{title}</h2>{children}</section>
)

export default function App({ initialLang = 'en', initialProject }: { initialLang?: Lang; initialProject?: string }) {
  const [route, setRoute] = useState(() => ({ lang: initialLang, project: initialProject }))
  const [cat, setCat] = useState('all')
  const [wipe, setWipe] = useState(false)
  const [mode, setMode] = useState<'dark' | 'light'>(initialMode)
  const [away, setAway] = useState(false)
  const [sel, setSel] = useState('')
  const [active, setActive] = useState('')
  useEffect(() => { try { const saved = localStorage.getItem('theme'); if (saved === 'dark' || saved === 'light') setMode(saved); else if (content.theme.mode === 'system') setMode(matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') } catch { /* storage unavailable */ } }, [])
  const { lang } = route
  const t = T[lang]
  const [live, setLive] = useState<Content | null>(null)
  const sourceContent = live ?? content
  const c = useMemo<Content>(() => sourceContent.identity.cv === '/cv/Ahmed-Adel-Fekry-Abdelkader-CV.pdf' ? sourceContent : ({
    ...sourceContent,
    identity: { ...sourceContent.identity, cv: '/cv/Ahmed-Adel-Fekry-Abdelkader-CV.pdf' },
  }), [sourceContent])
  const brandName = useMemo(() => tr(c.identity.nickname, lang) || tr(c.identity.name, lang), [c, lang])
  const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || c.seo.siteUrl || 'https://ahmed4k4.vercel.app'
  const go = (path: string) => {
    setWipe(true)
    setTimeout(() => { history.pushState(null, '', path); setRoute(parse()); scrollTo(0, 0) }, 260)
    setTimeout(() => setWipe(false), 760)
  }
  useEffect(() => {
    if (!new URLSearchParams(location.search).has('preview')) return
    const on = (e: MessageEvent) => { if (e.source !== window.parent || e.data?.type !== 'preview') return; const r = ContentSchema.safeParse(e.data.content); if (r.success) setLive(r.data) }
    addEventListener('message', on); return () => removeEventListener('message', on)
  }, [])
  useEffect(() => {
    if (new URLSearchParams(location.search).has('preview')) return
    void fetchPublished().then((r) => { if (r && JSON.stringify(r) !== JSON.stringify(content)) setLive(r) })
  }, [])
  useLayoutEffect(() => { document.documentElement.dataset.theme = mode }, [mode])
  const flip = () => { const n = mode === 'dark' ? 'light' : 'dark'; setMode(n); try { localStorage.setItem('theme', n) } catch { /* ignore */ } }
  useEffect(() => {
    const h = document.querySelector('.hero')
    if (!h) { setAway(true); return }
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting)); io.observe(h); return () => io.disconnect()
  }, [route.project])
  useLayoutEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.sec > h2, .sec > p, .pshow, .skills > div, .svc > div, .tl li, .ach li, .edu > div, .tabs, .cs, .roadmap-card')
    els.forEach((el, i) => { if (!el.classList.contains('rv')) { el.classList.add('rv'); el.style.setProperty('--d', `${(i % 6) * 70}ms`) } })
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target
      if (e.isIntersecting) { el.classList.add('in'); el.classList.remove('up') }
      else { el.classList.remove('in'); el.classList.toggle('up', e.boundingClientRect.top < 0) }
    }), { rootMargin: '-6% 0px -8% 0px' })
    els.forEach((el) => io.observe(el)); return () => io.disconnect()
  }, [route.project, lang, cat])
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('.sec').forEach((el) => io.observe(el)); return () => io.disconnect()
  }, [route.project, lang, cat])
  useEffect(() => { const f = () => setRoute(parse()); addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])

  const published = useMemo(() => c.projects.filter((p) => p.status === 'published'), [c.projects])
  const project = route.project ? published.find((p) => p.id === route.project) : undefined
  const shown = cat === 'all' ? published : published.filter((p) => p.categoryId === cat || (cat === 'web' && p.tags.some((tag) => ['Web Integration','Web Product','Conversational UI'].includes(tag))) || (cat === 'embedded' && p.tags.includes('Embedded Integration')) || (cat === 'ai' && p.tags.some((tag) => ['AI Integration','Machine Learning','Computer Vision'].includes(tag))))

  useEffect(() => {
    const h = document.documentElement
    h.lang = lang; h.dir = dirOf(lang); h.dataset.font = c.theme.font; h.dataset.motion = c.theme.motion; h.dataset.bp = String(c.theme.blueprint)
    document.title = project ? `${tr(project.title, lang)} — ${brandName}` : `${brandName} — ${tr(c.seo.title, lang)}`
    document.querySelector('meta[name=description]')?.setAttribute('content', project ? tr(project.summary, lang) : `${brandName}. ${tr(c.seo.description, lang)}`)
  }, [lang, project, c, brandName])

  const sw = () => go(`/${lang === 'en' ? 'ar' : 'en'}${project ? `/work/${project.id}` : ''}`)
  const field = (label: string, v: I18n) => (tr(v, lang) ? <div className="cs"><h2>{label}</h2><p>{tr(v, lang)}</p></div> : null)
  const stageName = (stage: Project['stage']) => stage === 'built' ? t.built : stage === 'prototype' ? t.prototype : t.development

  const caseStudy = (p: Project) => (
    <main className="wrap">
      <button onClick={() => go(`/${lang}#work`)}>{t.back}</button>
      <h1 className="ph">{tr(p.title, lang)}</h1>
      <p className="lead">{tr(p.summary, lang)}</p>
      <p className="project-stage" data-stage={p.stage}>{stageName(p.stage)}</p>
      {p.gallery?.length > 0 && <div className="cs-gallery">{p.gallery.slice(0, 3).map((src, i) => <figure key={src}><img src={src} alt={`${tr(p.title, lang)} ${i === 0 ? 'project visual' : i === 1 ? 'architecture diagram' : 'workflow diagram'}`} loading="lazy" /><figcaption>{lang === 'ar' ? ['تصور المشروع', 'المعمارية التقنية', 'تدفق العمل'][i] : ['Project visual', 'Architecture overview', 'Workflow map'][i]}</figcaption></figure>)}</div>}
      <p className="tag">{t.stack}: {p.tags.join(' · ')}</p>
      {field(t.role, p.caseStudy.role)}{field(t.problem, p.caseStudy.problem)}{field(t.solution, p.caseStudy.solution)}
      {field(t.architecture, p.caseStudy.architecture)}{field(t.result, p.caseStudy.result)}
      {p.url && p.url !== '#' && <a className="btn" href={p.url} target="_blank" rel="noopener noreferrer">{t.visit} ↗</a>}
    </main>
  )

  const groups = [...new Set(c.skills.map((s) => s.group))]
  const blocks: Record<string, () => ReactNode> = {
    about: () => <p className="lead">{tr(c.identity.bio, lang)}</p>,
    skills: () => (
      <div className="skills">{groups.map((g) => (
        <div key={g}><h3>{(() => { const I = GROUP_ICON[g] ?? Sparkles; return <I size={16} strokeWidth={1.75} /> })()}{g}</h3><ul>{c.skills.filter((s) => s.group === g).map((s) => <li key={s.id}>{s.name}{tr(s.level, lang) && <em>{tr(s.level, lang)}</em>}</li>)}</ul></div>
      ))}</div>
    ),
    experience: () => <ol className="tl">{c.experience.map((e) => (
      <li key={e.id}><span className="when"><Briefcase size={14} strokeWidth={1.75} /> {tr(e.period, lang)}</span><h3>{tr(e.role, lang)} · {e.company}</h3><p className="mut">{tr(e.summary, lang)}</p></li>
    ))}</ol>,
    work: () => {
      const active = shown.find((p) => p.id === sel) ?? shown[0]
      const cname = (id: string) => { const k = c.categories.find((x) => x.id === id); return k ? tr(k.name, lang) : id }
      const open = (p: Project) => (e: MouseEvent) => { e.preventDefault(); go(`/${lang}/work/${p.id}`) }
      const fact = (label: string, v: I18n) => (tr(v, lang) ? <div><span className="mono">{label}</span><p>{tr(v, lang)}</p></div> : null)
      return (<>
        <div className="tabs" role="group">
          <button aria-pressed={cat === 'all'} onClick={() => setCat('all')}>{t.all}<small>{published.length}</small></button>
          {c.categories.map((k) => <button key={k.id} aria-pressed={cat === k.id} onClick={() => setCat(k.id)}>{tr(k.name, lang)}<small>{published.filter((p) => p.categoryId === k.id).length}</small></button>)}
        </div>
        {shown.length === 0 && <p className="mut">{t.empty}</p>}
        {active && <div className="pshow">
          <ol className="plist">{shown.map((p, i) => (
            <li key={p.id}><a data-kind={p.categoryId} className={p.id === active.id ? 'on' : ''} href={`/${lang}/work/${p.id}`} onClick={open(p)} onMouseEnter={() => setSel(p.id)} onFocus={() => setSel(p.id)}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span><b>{tr(p.title, lang)}</b><span className="mono cat">{cname(p.categoryId)}</span><span className="project-stage" data-stage={p.stage}>{stageName(p.stage)}</span><ArrowUpRight size={20} strokeWidth={1.5} />
              <small>{tr(p.summary, lang)}</small></a></li>))}</ol>
          <aside className="pprev" data-kind={active.categoryId} aria-live="polite">
            <div className="frame"><div className="fbar"><i /><i /><i /><span className="mono">{cname(active.categoryId)}</span></div>
              <div className="fbody" key={active.id}>
                <h3>{tr(active.title, lang)}</h3><p>{tr(active.summary, lang)}</p>
                <span className="project-stage" data-stage={active.stage}>{stageName(active.stage)}</span><div className="chips">{active.tags.map((x) => <span key={x}>{x}</span>)}</div>
                {fact(t.role, active.caseStudy.role)}{fact(t.result, active.caseStudy.result)}
                <a className="btn" href={`/${lang}/work/${active.id}`} onClick={open(active)}>{t.open} <ArrowUpRight size={18} /></a>
              </div></div></aside>
        </div>}
      </>)
    },
    roadmap: () => (
      <div className="roadmap-grid">{c.roadmap.map((r, i) => (
        <article className="roadmap-card" key={r.id}>
          <div className="roadmap-top"><span className="mono">R&D / {String(i + 1).padStart(2, '0')}</span><b>{t.planned}</b></div>
          <h3>{tr(r.title, lang)}</h3><p>{tr(r.summary, lang)}</p>
          <div className="roadmap-info"><div><small>{t.level}</small><span>{tr(r.level, lang)}</span></div><div><small>{t.stack}</small><span>{tr(r.stack, lang)}</span></div><div><small>{t.focus}</small><span>{tr(r.focus, lang)}</span></div><div><small>{t.deliverables}</small><span>{tr(r.deliverables, lang)}</span></div></div>
        </article>
      ))}</div>
    ),
    services: () => <div className="svc">{c.services.map((v) => { const I = SERVICE_ICON[v.id] ?? Sparkles; return <div key={v.id}><span className="ico"><I size={22} strokeWidth={1.5} /></span><h3>{tr(v.title, lang)}</h3><p className="mut">{tr(v.summary, lang)}</p></div> })}</div>,
    education: () => <div className="edu">{c.education.map((e) => <div key={e.id}><span className="ico"><GraduationCap size={22} strokeWidth={1.5} /></span><p><b>{tr(e.title, lang)}</b><br /><span className="mut">{tr(e.place, lang)} · {tr(e.period, lang)}</span></p></div>)}</div>,
    achievements: () => <ul className="ach">{c.achievements.map((a) => <li key={a.id}>{tr(a.title, lang)}</li>)}</ul>,
    contact: () => (
      <p className="cta">
        {c.identity.email && <a className="btn" href={`mailto:${c.identity.email}`}><Mail size={18} /> {t.mail}</a>}
        {c.links.find((l) => l.group === 'personal' && l.url.includes('wa.me')) && <a className="btn alt" href={c.links.find((l) => l.group === 'personal' && l.url.includes('wa.me'))!.url} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> WhatsApp</a>}
        {c.identity.cv && <a className="btn alt" href={c.identity.cv} download><Download size={18} /> {t.cv}</a>}
      </p>),
  }
  const items = c.nav.filter((n) => n.visible && blocks[n.id])
  const nonEmpty = (id: string) => !({ skills: !c.skills.length, experience: !c.experience.length, services: !c.services.length, education: !c.education.length, achievements: !c.achievements.length, roadmap: !c.roadmap.length } as Record<string, boolean>)[id]

  const idx = Math.max(0, items.findIndex((n) => n.id === active))
  const cur = items[idx]
  return (<>
    <style>{themeCss(c.theme)}</style>
    <div className="grain" aria-hidden="true" />
    {c.identity.photo && <a className={`fab${away ? ' on' : ''}`} href="#top" aria-label="Back to top" tabIndex={away ? 0 : -1} onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}><img src={c.identity.photo} alt="" width={64} height={64} /></a>}<Chrome /><div className="ruler" aria-hidden="true" /><div className="reg" aria-hidden="true" /><div className={`wipe${wipe ? ' on' : ''}`} aria-hidden="true" />
    <header className="bar">
      <a href={`/${lang}`} onClick={(e) => { e.preventDefault(); go(`/${lang}`) }}><strong>{tr(c.identity.nickname, lang) || tr(c.identity.name, lang)}</strong></a>
      <nav aria-label="Primary navigation">
        <a href={`/${lang}`}>{lang === 'en' ? 'Overview' : 'الرئيسية'}</a>
        <a href={`/${lang}/web`}>{lang === 'en' ? 'Web' : 'الويب'}</a>
        <a href={`/${lang}/embedded`}>{lang === 'en' ? 'Embedded & IoT' : 'Embedded وIoT'}</a>
        <a href={`/${lang}/ai`}>{lang === 'en' ? 'AI & Automation' : 'الذكاء الاصطناعي'}</a>
        <a href={`/${lang}/projects`}>{lang === 'en' ? 'Projects' : 'المشاريع'}</a>
        <a href={`/${lang}/cv`}>CV</a>
        <a href={`/${lang}#contact`}>{lang === 'en' ? 'Contact' : 'تواصل'}</a>
      </nav>
      <button onClick={flip} aria-label={mode === 'dark' ? 'Light theme' : 'Dark theme'}>{mode === 'dark' ? <Sun size={14} /> : <Moon size={14} />}</button>
      <button onClick={sw} aria-label="Switch language"><Languages size={14} /> {lang === 'en' ? 'العربية' : 'English'}</button>
    </header>
    {project ? caseStudy(project) : route.project ? <main className="wrap"><p>404</p></main> : (
      <main className="wrap">
        <section className="hero">
          {c.identity.photo && <div className={`portrait${away ? ' paused' : ''}`}><div className="orbit-shell" aria-hidden="true"><i className="orbit orbit-a"/><i className="orbit orbit-b"/><i className="orbit-core"/></div><span className="orbit-tag orbit-web">WEB / NEXT.JS</span><span className="orbit-tag orbit-embedded">C++ / FIRMWARE</span><span className="orbit-tag orbit-iot">IoT / ROBOTICS</span><div className="pimg"><img src={c.identity.photo} alt={tr(c.identity.name, lang)} width={900} height={1193} fetchPriority="high" /><i className="scan" /></div></div>}
          <p className="mono">{tr(c.identity.role, lang)}</p>
          <div className="hero-specialties" aria-label={lang === 'en' ? 'Development disciplines' : 'مجالات التطوير'}><span><i/>WEB ENGINEERING</span><span><i/>EMBEDDED FIRMWARE</span><span><i/>IoT & ROBOTICS</span></div>
          <Typed key={lang + tr(c.identity.name, lang)} text={tr(c.identity.name, lang)} />
          <div className="hero-foot">
            <p className="lead">{tr(c.identity.tagline, lang).split(' ').map((w, i) => <span className="w" key={i} style={{ '--i': i } as CSSProperties}>{w} </span>)}</p>
            <div className="cta">{c.identity.cv && <a className="btn" href={c.identity.cv} download><Download size={18} /> {t.cv}</a>}<a className="btn alt" href={`/${lang}/cv`}>{lang === 'en' ? 'All CV versions' : 'كل نسخ CV'}</a><a className="mono" href={`/${lang}#about`}>↓ {lang === 'en' ? 'Scroll' : 'مرّر'}</a></div>
          </div>
          <div className="stats">{[published.length, c.skills.length, c.experience.length].map((n, i) => <div key={i}><b><Count to={n} /></b><span className="mono">{S[lang][i]}</span></div>)}</div>
        </section>
        <GitHubStats lang={lang} />
        {items.filter((n) => nonEmpty(n.id)).map((n, i) => <Sec key={n.id} id={n.id} n={i + 1} title={tr(n.label, lang)}>{blocks[n.id]()}</Sec>)}
        <div className="marquees" aria-hidden="true">{[0, 1].map((r) => <div key={r} className={`marquee${r ? ' r' : ''}`}><div>{[...c.skills, ...c.skills].map((k, i) => { const I = GROUP_ICON[k.group] ?? Sparkles; return <span className="chip" key={i}><I size={16} strokeWidth={1.75} />{k.name}</span> })}</div></div>)}</div>
      </main>)}
    {/* Structured data (JSON-LD): helps search engines connect the navbar/site name with this domain. */}
    <script
      id="portfolio-ld-json"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify([
          {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: brandName,
            jobTitle: tr(c.identity.role, lang),
            url: `${siteOrigin}/${lang}`,
            sameAs: c.links.filter((l) => l.group === 'personal' && ['GitHub', 'LinkedIn'].includes(l.label)).map((l) => l.url),
            description: tr(c.identity.tagline, lang),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: brandName,
            url: `${siteOrigin}/${lang}`,
            inLanguage: lang === 'ar' ? 'ar-EG' : 'en',
          },
        ]),
      }}
    />
    <footer className="foot">
      <div className="foot-grid">
        {([['personal', tr(c.identity.name, lang), tr(c.identity.role, lang)], ['archai', 'Archai Solutions', lang === 'en' ? 'Founder & CEO · company channels' : 'المؤسس والرئيس التنفيذي · قنوات الشركة']] as const).map(([g, title, sub]) => (
          <div key={g}><h3>{title}</h3><p className="mut">{sub}</p>
            <ul>{c.links.filter((l) => l.group === g).map((l) => <li key={g + l.label + l.url}><a href={l.label === 'Portfolio' ? `/${lang}` : l.url} target={l.label === 'Portfolio' || /^(mailto|tel):/.test(l.url) ? undefined : '_blank'} rel="noopener noreferrer"><LinkIcon url={l.label === 'Portfolio' ? `/${lang}` : l.url} />{l.label}</a></li>)}</ul></div>
        ))}
      </div>
      <div className="foot-bar mono"><span>© {new Date().getFullYear()} {tr(c.identity.name, lang)}{c.identity.handle ? ` · @${c.identity.handle}` : ''}</span><a href={`/${lang}#top`} onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}>↑ Top</a></div>
    </footer>
    <footer className="tb" aria-hidden="true"><span>{tr(c.identity.name, lang)}</span><span>{cur ? tr(cur.label, lang) : tr(c.identity.role, lang)}</span><span>SHEET {String(idx + 1).padStart(2, '0')}/{String(items.length).padStart(2, '0')}</span></footer>
  </>)
}
