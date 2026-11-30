import Link from 'next/link'
import { ArrowUpRight, Download, FileText, Github } from 'lucide-react'
import type { Content, Lang } from '../src/core/src'
import { tr } from '../src/core/src'
import PageShell from './PageShell'
import ProjectCard from './ProjectCard'
import { toCard } from '../lib/cards'
import GitHubStats from './GitHubStats'
import Scene3D, { type SceneVariant, type LayerKind } from './Scene3D'
import { SocialRow } from './SocialLinks'
import { ui } from '../lib/ui'

export type SpecialtyView = 'web' | 'embedded' | 'ai' | 'projects' | 'cv'

const TEXT = {
  en: {
    home: 'Overview', web: 'Web Engineering', embedded: 'Embedded & IoT', ai: 'AI & Automation', projects: 'All Projects', cv: 'CV Library',
    location: 'Cairo, Egypt', eyebrow: 'ENGINEERING PORTFOLIO', project: 'Projects', technologies: 'Technologies', built: 'Built', prototype: 'Prototype', development: 'In development', research: 'Research / Planned',
    caseStudy: 'Explore case study', repository: 'Source repository', noRepo: 'Repository link not supplied', problem: 'Challenge', solution: 'Engineering approach', role: 'Contribution', architecture: 'Architecture', result: 'Outcome', stack: 'Technology stack',
    researchTitle: 'Advanced R&D tracks', researchText: 'These are planned engineering directions and are intentionally separated from implemented projects.',
    cvsTitle: 'Choose the CV that matches the role', cvsText: 'Three focused PDF versions are available. The comprehensive CV includes cross-discipline work; the other two focus on Web and Embedded Systems.',
    fullCv: 'Comprehensive Engineering CV', fullDesc: 'Full profile across software engineering, AI-assisted applications, embedded firmware, IoT, hardware and robotics.',
    webCv: 'Web & Full-Stack CV', webDesc: 'Business platforms, Next.js products, backend/data architecture, security, dashboards and AI-enabled web workflows.',
    embeddedCv: 'Embedded Systems & IoT CV', embeddedDesc: 'C/C++, Arduino, AVR, ESP32, firmware, sensors, motor control, electronics, PCB and robotics.',
    word: 'Editable Word version', download: 'Download PDF', aiNote: 'AI development is represented through implemented integrations and clearly-labelled research concepts; no unverified model-training or production claims are made.',
    allWork: 'Browse all work', github: 'GitHub profile', contact: 'Contact', email: 'Email', linkedin: 'LinkedIn', back: 'Back to overview',
    webTitle: 'Web platforms built around real workflows', webSub: 'Full-stack applications, business systems, data architecture, customer operations, e-commerce and digital products.',
    embeddedTitle: 'Firmware that connects software to the physical world', embeddedSub: 'Microcontroller firmware, real-time control, IoT connectivity, electronics, robotics and system integration.',
    aiTitle: 'AI-enabled products and intelligent automation', aiSub: 'Practical AI integration across product workflows, computer configuration, voice interfaces and edge-vision research.',
    projectsTitle: 'Selected engineering work', projectsSub: 'A curated view of the larger products, platforms and prototypes developed across Web, AI, Embedded Systems, IoT and Robotics.',
  },
  ar: {
    home: 'الرئيسية', web: 'هندسة الويب', embedded: 'الأنظمة المدمجة وIoT', ai: 'الذكاء الاصطناعي والأتمتة', projects: 'كل المشاريع', cv: 'ملفات CV',
    location: 'القاهرة، مصر', eyebrow: 'ملف الأعمال الهندسي', project: 'مشروع', technologies: 'تقنية', built: 'منفذ', prototype: 'نموذج أولي', development: 'قيد التطوير', research: 'بحث / مخطط',
    caseStudy: 'عرض دراسة المشروع', repository: 'مستودع GitHub', noRepo: 'لا يوجد رابط مستودع متاح', problem: 'التحدي', solution: 'منهجية التنفيذ', role: 'المساهمة', architecture: 'المعمارية التقنية', result: 'المخرجات', stack: 'التقنيات المستخدمة',
    researchTitle: 'مسارات بحث وتطوير متقدمة', researchText: 'هذه اتجاهات هندسية مخطط لها، ويتم فصلها بوضوح عن المشروعات التي تم تنفيذها أو تطويرها بالفعل.',
    cvsTitle: 'اختر السيرة الذاتية المناسبة للوظيفة', cvsText: 'تتوفر ثلاث نسخ PDF متخصصة. النسخة الشاملة تجمع مجالات العمل، والنسختان الأخريان تركزان على الويب والأنظمة المدمجة.',
    fullCv: 'السيرة الذاتية الهندسية الشاملة', fullDesc: 'الملف الكامل في هندسة البرمجيات وتطبيقات الذكاء الاصطناعي والـFirmware والأنظمة المدمجة وإنترنت الأشياء والهاردوير والروبوتات.',
    webCv: 'سيرة ذاتية — Web & Full-Stack', webDesc: 'منصات الأعمال ومنتجات Next.js ومعمارية الـBackend وقواعد البيانات والأمان ولوحات التحكم وتكاملات الذكاء الاصطناعي.',
    embeddedCv: 'سيرة ذاتية — Embedded Systems & IoT', embeddedDesc: 'C/C++ وArduino وAVR وESP32 والـFirmware والحساسات والتحكم في المحركات والإلكترونيات وتصميم PCB والروبوتات.',
    word: 'نسخة Word قابلة للتعديل', download: 'تحميل PDF', aiNote: 'يتم عرض الذكاء الاصطناعي من خلال التكاملات المنفذة وأفكار البحث والتطوير المعلّمة بوضوح، دون ادعاء تدريب نماذج أو إطلاق أنظمة إنتاجية غير مؤكدة.',
    allWork: 'تصفح كل الأعمال', github: 'حساب GitHub', contact: 'تواصل', email: 'البريد الإلكتروني', linkedin: 'LinkedIn', back: 'العودة للرئيسية',
    webTitle: 'منصات ويب مبنية حول احتياجات تشغيل حقيقية', webSub: 'تطبيقات Full-Stack وأنظمة أعمال ومعمارية بيانات وإدارة عملاء وتجارة إلكترونية ومنتجات رقمية.',
    embeddedTitle: 'Firmware يربط البرمجيات بالعالم الفعلي', embeddedSub: 'برمجة المتحكمات والأنظمة اللحظية والتحكم وإنترنت الأشياء والإلكترونيات والروبوتات وتكامل الأنظمة.',
    aiTitle: 'منتجات مدعومة بالذكاء الاصطناعي وأتمتة ذكية', aiSub: 'تكاملات AI عملية داخل المنتجات، وتجميع الحواسيب، والواجهات الصوتية، وأبحاث الرؤية الحاسوبية الطرفية.',
    projectsTitle: 'مختارات من الأعمال الهندسية', projectsSub: 'عرض منظم للمنتجات والمنصات والنماذج المطورة في الويب والذكاء الاصطناعي والأنظمة المدمجة وإنترنت الأشياء والروبوتات.',
  },
} as const

const LAYER: Record<SpecialtyView, LayerKind> = { web: 'web', embedded: 'embedded', ai: 'ai', projects: 'projects', cv: 'cv' }
const SCENE: Record<SpecialtyView, SceneVariant> = { web: 'cube', embedded: 'stack', ai: 'orbit', projects: 'city', cv: 'sheets' }

const cvDownload = (value: string) => {
  if (value.startsWith('/cv/')) return `/api/cv/${encodeURIComponent(value.split('/').pop() || '')}`
  try { const url = new URL(value); url.searchParams.set('download', decodeURIComponent(url.pathname.split('/').pop() || 'cv-file')); return url.toString() }
  catch { return value }
}

const CV_FILES = (lang: Lang, files: Content['cvFiles']) => {
  const x = TEXT[lang]
  return [
    { key: 'full', title: x.fullCv, desc: x.fullDesc, pdf: cvDownload(files.fullPdf), docx: cvDownload(files.fullDocx), type: lang === 'ar' ? 'شاملة' : 'Comprehensive' },
    { key: 'web', title: x.webCv, desc: x.webDesc, pdf: cvDownload(files.webPdf), docx: cvDownload(files.webDocx), type: 'Web / Full-Stack' },
    { key: 'embedded', title: x.embeddedCv, desc: x.embeddedDesc, pdf: cvDownload(files.embeddedPdf), docx: cvDownload(files.embeddedDocx), type: 'Embedded / IoT' },
  ]
}

export default function SpecialtyPage({ lang, view, data }: { lang: Lang; view: SpecialtyView; data: Content }) {
  const t = TEXT[lang]
  const common = ui(lang)
  const all = data.projects.filter((p) => p.status === 'published')
  const projects = view === 'web'
    ? all.filter((p) => p.categoryId === 'web' || p.tags.some((tag) => ['Web Integration', 'Web Product', 'Conversational UI'].includes(tag)))
    : view === 'embedded'
      ? all.filter((p) => ['embedded', 'hardware', 'robotics'].includes(p.categoryId) || p.tags.includes('Embedded Integration'))
      : view === 'ai'
        ? all.filter((p) => p.categoryId === 'ai' || p.tags.some((tag) => ['AI Integration', 'Machine Learning', 'Computer Vision'].includes(tag)))
        : all
  const heading = {
    web: [t.webTitle, t.webSub], embedded: [t.embeddedTitle, t.embeddedSub], ai: [t.aiTitle, t.aiSub], projects: [t.projectsTitle, t.projectsSub], cv: [t.cvsTitle, t.cvsText],
  }[view]
  const rAndD = view === 'ai'
    ? data.roadmap.filter((r) => ['edge-ai-rover', 'edge-vision-inspection', 'esp32-ai-voice-terminal', 'assistive-vision-audio-device'].includes(r.id))
    : view === 'embedded'
      ? data.roadmap.filter((r) => ['uav-autopilot', 'iiot-maintenance', 'smart-energy', 'warehouse-agv', 'mini-scada', 'can-logger', 'offline-attendance-terminal', 'smart-greenhouse', 'logic-analyzer', 'ros2-fleet'].includes(r.id))
      : []
  const technologies = new Set(projects.flatMap((p) => p.tags)).size
  const categoryName = (id: string) => { const k = data.categories.find((x) => x.id === id); return k ? tr(k.name, lang) : id }

  return (
    <PageShell lang={lang} data={data} active={view} otherPath={`/${view}`}>
      <div className="page">
        <header className="page-head has-scene">
          <div className="page-head-copy">
          <h1>{heading[0]}</h1>
          <p className="lead measure">{heading[1]}</p>
          {view === 'ai' && <p className="note">{t.aiNote}</p>}
          {view !== 'cv' && (
            <dl className="facts">
              <div><dt>{t.project}</dt><dd>{projects.length}</dd></div>
              <div><dt>{t.technologies}</dt><dd>{technologies}</dd></div>
              <div><dt>{lang === 'ar' ? 'مهارة تقنية' : 'Technical skills'}</dt><dd>{data.skills.length}</dd></div>
            </dl>
          )}
          <div className="cta-row">
            <Link className="btn btn-primary" href={view === 'projects' ? `/${lang}/cv` : `/${lang}/projects`}>{view === 'projects' ? t.cv : t.allWork}<ArrowUpRight size={16} aria-hidden="true" /></Link>
            <a className="btn btn-ghost" href="https://github.com/ahmed4k4" target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" />{t.github}</a>
          </div>
          <SocialRow links={data.links.filter((l) => l.group === 'personal')} lang={lang} />
          </div>
          <Scene3D variant={SCENE[view]} labels={view === 'cv' ? ['CV'] : undefined} reveal="zoom" />
        </header>

        {view === 'cv' ? (
          <section className="section" aria-label={t.cvsTitle}>
            <div className="grid grid-cards">{CV_FILES(lang, data.cvFiles).map((cv) => (
              <article className="card cv-card rv" key={cv.key}>
                <span className="icon-box"><FileText size={22} strokeWidth={1.5} aria-hidden="true" /></span>
                <p className="muted">{cv.type}</p><h2>{cv.title}</h2><p>{cv.desc}</p>
                <div className="cta-row">
                  <a className="btn btn-primary" href={cv.pdf} download>{t.download}<Download size={16} aria-hidden="true" /></a>
                  <a className="btn btn-ghost" href={cv.docx} download>DOCX<Download size={15} aria-hidden="true" /></a>
                </div>
              </article>
            ))}</div>
            <p className="note">{lang === 'ar' ? 'كل نسخة متاحة بصيغتي PDF وWord القابل للتعديل، ومكتوبة بتنسيق متوافق مع أنظمة ATS.' : 'Every version is available as PDF and editable Word, formatted to be ATS-friendly.'}</p>
          </section>
        ) : (
          <>
            {view === 'projects' && <section className="section"><GitHubStats lang={lang} /></section>}
            <section className="section" aria-label={heading[0]}>
              <p className="muted section-count">{lang === 'ar' ? `${projects.length} مشروعًا من سجل الأعمال الحالي.` : `${projects.length} projects from the current catalogue.`}</p>
              <div className="grid grid-projects">{projects.map((p, i) => <ProjectCard key={p.id} project={toCard(p, lang)} lang={lang} categoryName={categoryName(p.categoryId)} priority={i < 2} />)}</div>
            </section>
            {rAndD.length > 0 && (
              <section className="section">
                <div className="section-head"><h2>{t.researchTitle}</h2><p>{t.researchText}</p></div>
                <div className="grid grid-cards">{rAndD.map((item) => (
                  <article className="card roadmap rv" key={item.id}>
                    <span className="stage" data-stage="planned">{t.research}</span>
                    <h3>{tr(item.title, lang)}</h3><p>{tr(item.summary, lang)}</p>
                    <dl>
                      <div><dt>{lang === 'ar' ? 'مستوى التحدي' : 'Engineering level'}</dt><dd>{tr(item.level, lang)}</dd></div>
                      <div><dt>{t.stack}</dt><dd>{tr(item.stack, lang)}</dd></div>
                      <div><dt>{lang === 'ar' ? 'محاور التطوير' : 'Engineering focus'}</dt><dd>{tr(item.focus, lang)}</dd></div>
                    </dl>
                  </article>
                ))}</div>
              </section>
            )}
          </>
        )}

        <section className="section cta-band sec-scene rv">
          <Scene3D variant="layers" kind={LAYER[view]} lang={lang} size="sm" className="hide-lite" reveal="zoom" />
          <h2>{lang === 'ar' ? 'نبني أنظمة متكاملة من الواجهة إلى الهاردوير.' : 'Complete systems, from the interface to the hardware.'}</h2>
          <div className="cta-row">
            <a className="btn btn-primary" href={`mailto:${data.identity.email}`}>{common.email}</a>
            <Link className="btn btn-ghost" href={`/${lang}/cv`}>{t.cv}</Link>
          </div>
        </section>
      </div>
    </PageShell>
  )
}
