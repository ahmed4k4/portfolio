import Link from 'next/link'
import type { ReactNode } from 'react'
import { Download, Mail, MessageCircle } from 'lucide-react'
import PageShell from './PageShell'
import WorkSection from './WorkSection'
import GitHubStats, { GitHubHeroMetrics } from './GitHubStats'
import Scene3D from './Scene3D'
import ContactForm from './ContactForm'
import FaqSection from './FaqSection'
import { SocialRow } from './SocialLinks'
import { toCard } from '../lib/cards'
import { ui } from '../lib/ui'
import { Briefcase, GraduationCap, GROUP_ICON, SERVICE_ICON, Sparkles } from './icons'
import { tr, type Content, type Lang } from '../src/core/src'

const Section = ({ id, title, n, children }: { id: string; title: string; n: number; children: ReactNode }) => (
  <section id={id} className="section"><div className="section-head rv"><span className="section-no" aria-hidden="true">{String(n).padStart(2, '0')}</span><h2>{title}</h2></div>{children}</section>
)

/** Decorative circuit traces behind the hero. Static SVG; the pulse is a short CSS dash animation (desktop only). */
const Traces = () => (
  <svg className="traces" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <g className="traces-base"><path d="M0 130H260L310 80H620L670 130H1200" /><path d="M0 300H180L230 350H520L570 300H900L950 250H1200" /><path d="M0 430H420L470 480H800L850 430H1200" /><circle cx="310" cy="80" r="4" /><circle cx="570" cy="300" r="4" /><circle cx="850" cy="430" r="4" /></g>
    <g className="traces-pulse"><path d="M0 130H260L310 80H620L670 130H1200" /><path d="M0 300H180L230 350H520L570 300H900L950 250H1200" /><path d="M0 430H420L470 480H800L850 430H1200" /></g>
  </svg>
)

const STACK = {
  en: { title: 'Software and hardware, in one stack', text: 'I build the whole path a product takes: the interface people use, the firmware that runs on the device, and the electronics underneath.', layers: [['Interface', 'Next.js · React · TypeScript', 'Dashboards, bilingual web apps, admin tools'], ['Firmware', 'C/C++ · ESP32 · AVR', 'Drivers, protocols, real-time control'], ['Hardware', 'Sensors · Motors · PCB', 'Prototypes, wiring, schematic and board design']] },
  ar: { title: 'برمجيات وهاردوير في منظومة واحدة', text: 'أبني المسار كاملًا: الواجهة التي يستخدمها الناس، والـfirmware الذي يعمل على الجهاز، والإلكترونيات التي تحته.', layers: [['الواجهة', 'Next.js · React · TypeScript', 'لوحات تحكم وتطبيقات ويب ثنائية اللغة'], ['Firmware', 'C/C++ · ESP32 · AVR', 'درايفرات وبروتوكولات وتحكم لحظي'], ['الهاردوير', 'حساسات · موتورات · PCB', 'نماذج أولية وتوصيلات وتصميم دوائر']] },
} as const

/** Interactive isometric stack (pure CSS 3D). Follows the mouse on desktop and the scroll position everywhere. */
function StackSection({ lang }: { lang: Lang }) {
  const s = STACK[lang]
  return (
    <section className="page section stack" aria-labelledby="stack-title">
      <div className="stack-copy rv">
        <h2 id="stack-title">{s.title}</h2>
        <p className="lead">{s.text}</p>
        <ul>{s.layers.map(([name, tech, text]) => <li key={name}><b>{name}</b><span>{tech}</span><small>{text}</small></li>)}</ul>
      </div>
      <Scene3D variant="stack" labels={s.layers.map((l) => l[0])} reveal="zoom" />
    </section>
  )
}

/** Server-rendered overview. Only the filter, the live GitHub numbers and the reveal observer ship JS. */
export default function HomeView({ lang, data: c }: { lang: Lang; data: Content }) {
  const t = ui(lang)
  const published = c.projects.filter((p) => p.status === 'published')
  const cards = published.map((p) => toCard(p, lang))
  const categories = c.categories.map((k) => ({ id: k.id, name: tr(k.name, lang) }))
  const whatsapp = c.links.find((l) => l.group === 'personal' && l.url.includes('wa.me'))
  const cvUrl = c.identity.cv || c.cvFiles.fullPdf
  const cv = cvUrl.startsWith('/cv/') ? `/api/cv/${cvUrl.split('/').pop()}` : cvUrl
  const groups = [...new Set(c.skills.map((s) => s.group))]
  const disciplines = lang === 'ar' ? ['هندسة الويب', 'Embedded Firmware', 'IoT والروبوتات'] : ['Web engineering', 'Embedded firmware', 'IoT & robotics']
  const chips = lang === 'ar' ? ['Next.js', 'C++ Firmware', 'IoT'] : ['Next.js', 'C++ firmware', 'IoT']

  const blocks: Record<string, () => ReactNode> = {
    about: () => (
      <div className="about-grid">
        <p className="lead measure rv">{tr(c.identity.bio, lang)}</p>
        <Scene3D variant="cube" size="sm" reveal="zoom" />
      </div>
    ),
    skills: () => (
      <div className="sec-scene"><div className="grid grid-skills">{groups.map((g) => {
        const Icon = GROUP_ICON[g] ?? Sparkles
        return <div className="card skill-group rv" key={g}><h3><Icon size={17} strokeWidth={1.75} aria-hidden="true" />{g}</h3>
          <ul>{c.skills.filter((s) => s.group === g).map((s) => <li key={s.id}>{s.name}{tr(s.level, lang) && <em>{tr(s.level, lang)}</em>}</li>)}</ul></div>
      })}</div><Scene3D variant="orbit" size="sm" className="hide-lite" reveal="zoom" /></div>
    ),
    experience: () => (
      <div className="sec-scene"><ol className="timeline">{c.experience.map((e) => (
        <li className="card rv" key={e.id}><span className="when"><Briefcase size={14} strokeWidth={1.75} aria-hidden="true" />{tr(e.period, lang)}</span>
          <h3>{tr(e.role, lang)} <small>{e.company}</small></h3><p>{tr(e.summary, lang)}</p></li>
      ))}</ol><Scene3D variant="layers" kind="cv" lang={lang} size="sm" className="hide-lite" reveal="zoom" /></div>
    ),
    work: () => <WorkSection lang={lang} projects={cards} categories={categories} />,
    roadmap: () => (
      <div className="sec-scene"><div className="grid grid-cards">{c.roadmap.map((r) => (
        <article className="card roadmap rv" key={r.id}>
          <span className="stage" data-stage="planned">{lang === 'ar' ? 'مخطط / بحث وتطوير' : 'Planned / R&D'}</span>
          <h3>{tr(r.title, lang)}</h3><p>{tr(r.summary, lang)}</p>
          <dl><div><dt>{lang === 'ar' ? 'مستوى التحدي' : 'Difficulty'}</dt><dd>{tr(r.level, lang)}</dd></div><div><dt>{t.stack}</dt><dd>{tr(r.stack, lang)}</dd></div></dl>
        </article>
      ))}</div><Scene3D variant="layers" kind="ai" lang={lang} size="sm" className="hide-lite" reveal="zoom" /></div>
    ),
    services: () => (
      <div className="sec-scene"><div className="grid grid-cards">{c.services.map((v) => { const Icon = SERVICE_ICON[v.id] ?? Sparkles; return (
        <div className="card service rv" key={v.id}><span className="icon-box"><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></span><h3>{tr(v.title, lang)}</h3><p>{tr(v.summary, lang)}</p></div>
      ) })}</div><Scene3D variant="layers" kind="web" lang={lang} size="sm" className="hide-lite" reveal="zoom" /></div>
    ),
    education: () => (
      <div className="sec-scene"><div className="grid grid-cards">{c.education.map((e) => (
        <div className="card service rv" key={e.id}><span className="icon-box"><GraduationCap size={22} strokeWidth={1.5} aria-hidden="true" /></span>
          <h3>{tr(e.title, lang)}</h3><p>{tr(e.place, lang)} · {tr(e.period, lang)}</p></div>
      ))}</div><Scene3D variant="sheets" labels={[lang === 'ar' ? 'التعليم' : 'Education']} size="sm" className="hide-lite" reveal="zoom" /></div>
    ),
    achievements: () => (
      <div className="sec-scene"><ul className="checklist">{c.achievements.map((a) => <li className="rv" key={a.id}>{tr(a.title, lang)}</li>)}</ul><Scene3D variant="cube" size="sm" className="hide-lite" reveal="zoom" /></div>
    ),
    contact: () => (
      <div className="contact-band rv">
        <div>
          <h3>{lang === 'ar' ? 'عندك فكرة أو مشروع؟ خلينا نبنيه من الواجهة للهاردوير.' : 'Got a product in mind? Let\u2019s build it from the interface to the hardware.'}</h3>
          <div className="cta-row">
            {c.identity.email && <a className="btn btn-primary" href={`mailto:${c.identity.email}`}><Mail size={17} aria-hidden="true" />{t.email}</a>}
            {whatsapp && <a className="btn btn-ghost" href={whatsapp.url} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" />{t.whatsapp}</a>}
            {cv && <a className="btn btn-ghost" href={cv} download><Download size={17} aria-hidden="true" />{t.downloadCv}</a>}
          </div>
          <SocialRow links={c.links.filter((l) => l.group === 'personal')} lang={lang} />
          <ContactForm lang={lang} />
        </div>
        <Scene3D variant="orbit" size="sm" />
      </div>
    ),
  }
  const empty: Record<string, boolean> = { skills: !c.skills.length, experience: !c.experience.length, services: !c.services.length, education: !c.education.length, achievements: !c.achievements.length, roadmap: !c.roadmap.length }
  const items = c.nav.filter((n) => n.visible && blocks[n.id] && !empty[n.id])
  const marquee = c.skills.map((s) => s.name)

  return (
    <PageShell lang={lang} data={c} active="overview">
      <div className="hero-wrap">
        <Traces />
        <section className="hero page">
          <div className="hero-copy">
            <p className="hero-role">{tr(c.identity.role, lang)}</p>
            <h1>{tr(c.identity.name, lang)}</h1>
            <p className="lead">{tr(c.identity.tagline, lang)}</p>
            <ul className="tags hero-tags" aria-label={lang === 'ar' ? 'مجالات التطوير' : 'Disciplines'}>{disciplines.map((d) => <li key={d}>{d}</li>)}</ul>
            <div className="cta-row">
              {cv && <a className="btn btn-primary" href={cv} download><Download size={17} aria-hidden="true" />{t.downloadCv}</a>}
              <Link className="btn btn-ghost" href={`/${lang}/cv`}>{t.allCv}</Link>
              <Link className="btn btn-ghost" href={`/${lang}/projects`}>{t.nav.projects}</Link>
            </div>
          </div>
          {c.identity.photo && (
            <figure className="portrait tilt">
              <img src={c.identity.photo} alt={tr(c.identity.name, lang)} width={900} height={1193} fetchPriority="high" decoding="async" />
              {chips.map((x, i) => <span key={x} className={`float-chip float-chip-${i + 1}`} aria-hidden="true">{x}</span>)}
            </figure>
          )}
          <GitHubHeroMetrics lang={lang} projects={published.length} />
        </section>
      </div>
      <div className="marquee" aria-hidden="true"><div className="marquee-track">{[...marquee, ...marquee].map((n, i) => <span key={i}>{n}</span>)}</div></div>
      <StackSection lang={lang} />
      <div className="page">
        {items.map((n, i) => (
          <div key={n.id}>
            <Section id={n.id} n={i + 1} title={tr(n.label, lang)}>{blocks[n.id]()}</Section>
            {n.id === 'work' && <section className="section" id="github"><GitHubStats lang={lang} /></section>}
          </div>
        ))}
        <FaqSection lang={lang} data={c} />
      </div>
    </PageShell>
  )
}
