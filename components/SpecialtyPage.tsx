import { ArrowLeft, ArrowRight, ArrowUpRight, Cpu, Download, FileText, Github, Layers3, Sparkles, TerminalSquare } from 'lucide-react'
import type { Content, Lang, Project } from '../src/core/src'
import { tr } from '../src/core/src'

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

const PROJECT_ART: Record<string, string> = {
  'archai-hub': '/projects/work-archai-hub.svg',
  'secure-lms': '/projects/work-lms.svg',
  'archai-pos-print': '/projects/work-pos.svg',
  'archai-nfc': '/projects/work-nfc.svg',
  'pc-build-ai': '/projects/work-pc-builder.svg',
  'network-monitor': '/projects/work-network-monitor.svg',
  'smart-home-platform': '/projects/work-smart-home.svg',
  'fire-fighting-robot': '/projects/work-fire-fighting.svg',
  'interactive-robot': '/projects/work-robotics.svg',
  'line-follower-robot': '/projects/work-robotics.svg',
  'robotic-arm': '/projects/work-robotics.svg',
  'python-ai-api': '/projects/work-python-ai-api.svg',
  'web-chat-application': '/projects/work-chat.svg',
  'online-exam-quiz-platform': '/projects/work-exam.svg',
  'cv-portfolio-websites': '/projects/work-cv-portfolio.svg',
  'quran-reading-audio-site': '/projects/work-quran-site.svg',
  'restaurant-websites': '/projects/work-restaurant.svg',
  'early-ecommerce-storefronts': '/projects/work-ecommerce-legacy.svg',
}

const cvDownload = (value: string) => {
  if (value.startsWith('/cv/')) return `/api/cv/${encodeURIComponent(value.split('/').pop() || '')}`
  try { const url = new URL(value); url.searchParams.set('download', decodeURIComponent(url.pathname.split('/').pop() || 'cv-file')); return url.toString() }
  catch { return value }
}

const CV_FILES = (lang: Lang, files: Content['cvFiles']) => [
  { key: 'full', title: lang === 'ar' ? TEXT.ar.fullCv : TEXT.en.fullCv, desc: lang === 'ar' ? TEXT.ar.fullDesc : TEXT.en.fullDesc, pdf: cvDownload(files.fullPdf), docx: cvDownload(files.fullDocx), type: 'COMPREHENSIVE ENGINEERING' },
  { key: 'web', title: lang === 'ar' ? TEXT.ar.webCv : TEXT.en.webCv, desc: lang === 'ar' ? TEXT.ar.webDesc : TEXT.en.webDesc, pdf: cvDownload(files.webPdf), docx: cvDownload(files.webDocx), type: 'WEB / FULL-STACK' },
  { key: 'embedded', title: lang === 'ar' ? TEXT.ar.embeddedCv : TEXT.en.embeddedCv, desc: lang === 'ar' ? TEXT.ar.embeddedDesc : TEXT.en.embeddedDesc, pdf: cvDownload(files.embeddedPdf), docx: cvDownload(files.embeddedDocx), type: 'EMBEDDED / IoT' },
]

function Stage({ project, lang }: { project: Project; lang: Lang }) {
  const t = TEXT[lang]
  const label = project.stage === 'built' ? t.built : project.stage === 'prototype' ? t.prototype : t.development
  return <span className={`sp-stage sp-stage--${project.stage}`}>{label}</span>
}

function ProjectCard({ project, lang, index }: { project: Project; lang: Lang; index: number }) {
  const t = TEXT[lang]
  const gallery = project.gallery?.length ? project.gallery : PROJECT_ART[project.id] ? [PROJECT_ART[project.id]] : []
  return (
    <article className="sp-project-card">
      <div className="sp-project-top"><span className="sp-index">{String(index + 1).padStart(2, '0')} / PROJECT</span><Stage project={project} lang={lang} /></div>
      <div className="sp-project-art">{gallery.length ? <div className="sp-gallery">{gallery.slice(0, 3).map((src, i) => <img key={src} src={src} alt={`${tr(project.title, lang)} ${i === 0 ? 'project visual' : i === 1 ? 'architecture diagram' : 'workflow diagram'}`} loading="lazy" />)}</div> : <div className={`sp-art-fallback sp-art-${project.categoryId}`}><span>AHMED4K4 / {project.categoryId.toUpperCase()}</span><b>{tr(project.title, lang)}</b><i>ENGINEERING CASE STUDY</i></div>}</div>
      <p className="sp-category">{project.categoryId.toUpperCase()}</p>
      <h2>{tr(project.title, lang)}</h2>
      <p className="sp-summary">{tr(project.summary, lang)}</p>
      <div className="sp-project-detail">
        <div><b>{t.problem}</b><p>{tr(project.caseStudy.problem, lang)}</p></div>
        <div><b>{t.solution}</b><p>{tr(project.caseStudy.solution, lang)}</p></div>
        <div><b>{t.role}</b><p>{tr(project.caseStudy.role, lang)}</p></div>
        <div><b>{t.architecture}</b><p>{tr(project.caseStudy.architecture, lang)}</p></div>
        <div><b>{t.result}</b><p>{tr(project.caseStudy.result, lang)}</p></div>
      </div>
      <div className="sp-tags" aria-label={t.stack}>{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      <div className="sp-actions">
        <a className="sp-link sp-link--primary" href={`/${lang}/work/${project.id}`}>{t.caseStudy} <ArrowUpRight size={16} /></a>
        {project.url && project.url !== '#' ? <a className="sp-link" href={project.url} target="_blank" rel="noreferrer">{t.repository} <Github size={15} /></a> : <span className="sp-muted-link">{t.noRepo}</span>}
      </div>
    </article>
  )
}

export default function SpecialtyPage({ lang, view, data }: { lang: Lang; view: SpecialtyView; data: Content }) {
  const t = TEXT[lang]
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  const allProjects = data.projects.filter((p) => p.status === 'published')
  const projects = view === 'web'
    ? allProjects.filter((p) => p.categoryId === 'web' || p.tags.some((tag) => ['Web Integration', 'Web Product', 'Conversational UI'].includes(tag)))
    : view === 'embedded'
      ? allProjects.filter((p) => ['embedded', 'hardware', 'robotics'].includes(p.categoryId) || p.tags.includes('Embedded Integration'))
      : view === 'ai'
        ? allProjects.filter((p) => p.categoryId === 'ai' || p.tags.some((tag) => ['AI Integration', 'Machine Learning', 'Computer Vision'].includes(tag)))
        : allProjects
  const titles = {
    web: [t.webTitle, t.webSub, 'WEB / FULL-STACK'],
    embedded: [t.embeddedTitle, t.embeddedSub, 'EMBEDDED / IoT / ROBOTICS'],
    ai: [t.aiTitle, t.aiSub, 'AI / AUTOMATION / EDGE'],
    projects: [t.projectsTitle, t.projectsSub, 'SELECTED ENGINEERING WORK'],
    cv: [t.cvsTitle, t.cvsText, 'CV / DOWNLOAD CENTER'],
  } as const
  const [title, subtitle, overline] = titles[view]
  const links = [
    { key: 'web', path: '/web', icon: <Layers3 size={15} /> },
    { key: 'embedded', path: '/embedded', icon: <Cpu size={15} /> },
    { key: 'ai', path: '/ai', icon: <Sparkles size={15} /> },
    { key: 'projects', path: '/projects', icon: <TerminalSquare size={15} /> },
    { key: 'cv', path: '/cv', icon: <FileText size={15} /> },
  ] as const
  const rAndD = view === 'ai'
    ? data.roadmap.filter((r) => ['edge-ai-rover', 'edge-vision-inspection', 'esp32-ai-voice-terminal', 'assistive-vision-audio-device'].includes(r.id))
    : view === 'embedded'
      ? data.roadmap.filter((r) => ['uav-autopilot', 'iiot-maintenance', 'smart-energy', 'warehouse-agv', 'mini-scada', 'can-logger', 'offline-attendance-terminal', 'smart-greenhouse', 'logic-analyzer', 'ros2-fleet'].includes(r.id))
      : []
  const technologies = [...new Set(projects.flatMap((p) => p.tags))]
  const projectsHref = `/${lang}/projects`

  return (
    <div className="sp-shell" dir={dir}>
      <header className="sp-header">
        <a className="sp-brand" href={`/${lang}`}><img src={data.identity.photo || '/uploads/profile.webp'} alt={tr(data.identity.name, lang)} /><span><b>{tr(data.identity.nickname, lang)}</b><small>{lang === 'ar' ? 'هندسة البرمجيات والهاردوير' : 'SOFTWARE × HARDWARE'}</small></span></a>
        <nav className="sp-nav" aria-label="Primary navigation">
          <a href={`/${lang}`}>{t.home}</a>
          {links.map((link) => <a key={link.key} className={view === link.key ? 'is-active' : ''} href={`/${lang}${link.path}`}>{link.icon}{t[link.key]}</a>)}
        </nav>
        <a className="sp-language" href={`/${lang === 'ar' ? 'en' : 'ar'}${view === 'cv' ? '/cv' : `/${view}`}`}>{lang === 'ar' ? 'EN' : 'عربي'}</a>
      </header>

      <main className="sp-main">
        <section className="sp-hero">
          <div className="sp-hero-copy">
            <p className="sp-eyebrow"><i />{t.eyebrow} / {overline}</p>
            <h1>{title}</h1>
            <p className="sp-hero-sub">{subtitle}</p>
            {view === 'ai' && <p className="sp-ai-note">{t.aiNote}</p>}
            <div className="sp-hero-actions">
              <a className="sp-button sp-button--solid" href={view === 'projects' ? `/${lang}/cv` : projectsHref}>{view === 'projects' ? t.cv : t.allWork} <ArrowUpRight size={17} /></a>
              <a className="sp-button" href="https://github.com/ahmed4k4" target="_blank" rel="noreferrer">{t.github} <Github size={16} /></a>
            </div>
          </div>
          <div className="sp-hero-metrics">
            <div><b>{projects.length}</b><span>{t.project}</span></div>
            <div><b>{technologies.length}</b><span>{t.technologies}</span></div>
            <div><b>{data.skills.length}</b><span>{lang === 'ar' ? 'مهارة تقنية' : 'Technical skills'}</span></div>
          </div>
        </section>

        {view === 'cv' ? (
          <section className="sp-cv-section">
            <div className="sp-section-heading"><span>01 / CV VERSIONS</span><h2>{t.cvsTitle}</h2><p>{t.cvsText}</p></div>
            <div className="sp-cv-grid">
              {CV_FILES(lang, data.cvFiles).map((cv, index) => (
                <article className="sp-cv-card" key={cv.key}>
                  <div className="sp-cv-art"><FileText size={42} strokeWidth={1.2} /><span>0{index + 1}</span></div>
                  <p className="sp-category">{cv.type}</p>
                  <h2>{cv.title}</h2>
                  <p>{cv.desc}</p>
                  <div className="sp-cv-downloads"><a className="sp-link sp-link--primary" href={cv.pdf} download>{t.download} <Download size={17} /></a><a className="sp-link" href={cv.docx} download>DOCX <Download size={15} /></a></div>
                </article>
              ))}
            </div>
            <p className="sp-word-note"><FileText size={18} /><span>{lang === 'ar' ? 'كل نسخة متاحة بصيغتي PDF وWord القابل للتعديل.' : 'Every CV version is available in PDF and editable Word format.'}</span></p>
          </section>
        ) : (
          <>
            <section className="sp-project-section">
              <div className="sp-section-heading"><span>01 / {view === 'ai' ? 'AI PROJECTS' : view === 'web' ? 'WEB SYSTEMS' : view === 'embedded' ? 'FIRMWARE & HARDWARE' : 'PROJECT INDEX'}</span><h2>{view === 'web' ? t.webTitle : view === 'embedded' ? t.embeddedTitle : view === 'ai' ? t.aiTitle : t.projectsTitle}</h2><p>{lang === 'ar' ? `يتم عرض ${projects.length} مشروعًا من سجل الأعمال الحالي، مع توضيح مرحلة كل مشروع والتقنيات المستخدمة.` : `${projects.length} entries from the current portfolio catalogue, with each project's delivery stage and technology stack clearly identified.`}</p></div>
              <div className="sp-project-grid">{projects.map((project, index) => <ProjectCard key={project.id} project={project} lang={lang} index={index} />)}</div>
            </section>
            {rAndD.length > 0 && (
              <section className="sp-rnd-section">
                <div className="sp-section-heading"><span>02 / RESEARCH & DEVELOPMENT</span><h2>{t.researchTitle}</h2><p>{t.researchText}</p></div>
                <div className="sp-rnd-grid">{rAndD.map((item, index) => (
                  <article className="sp-rnd-card" key={item.id}>
                    <div className="sp-project-top"><span className="sp-index">R&D / {String(index + 1).padStart(2, '0')}</span><span className="sp-stage sp-stage--planned">{t.research}</span></div>
                    <h3>{tr(item.title, lang)}</h3><p>{tr(item.summary, lang)}</p>
                    <dl><div><dt>{lang === 'ar' ? 'مستوى التحدي' : 'Engineering level'}</dt><dd>{tr(item.level, lang)}</dd></div><div><dt>{t.stack}</dt><dd>{tr(item.stack, lang)}</dd></div><div><dt>{lang === 'ar' ? 'محاور التطوير' : 'Engineering focus'}</dt><dd>{tr(item.focus, lang)}</dd></div><div><dt>{lang === 'ar' ? 'المخرجات المستهدفة' : 'Target deliverables'}</dt><dd>{tr(item.deliverables, lang)}</dd></div></dl>
                  </article>
                ))}</div>
              </section>
            )}
          </>
        )}

        <section className="sp-bottom-cta">
          <div><span>AHMED4K4 / ENGINEERING</span><h2>{lang === 'ar' ? 'نبني أنظمة متكاملة من الواجهة إلى الهاردوير.' : 'Engineering complete systems — from interface to hardware.'}</h2></div>
          <div className="sp-bottom-links"><a href={`/${lang}/cv`}>{t.cv} <ArrowUpRight size={16} /></a><a href={`/${lang}/projects`}>{t.allWork} <ArrowUpRight size={16} /></a><a href={`mailto:${data.identity.email}`}>{t.contact} <ArrowUpRight size={16} /></a></div>
        </section>
      </main>
      <footer className="sp-footer"><span>© {new Date().getFullYear()} {tr(data.identity.name, lang)} · Ahmed4k4</span><span>{t.location}</span><a href={`/${lang}`}>{t.back} {lang === 'ar' ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}</a></footer>
    </div>
  )
}
