import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { content, tr } from '../../src/core/src'
import { fetchPublished } from '../../lib/remote'
import HomeView from '../../components/HomeView'
import SpecialtyPage, { type SpecialtyView } from '../../components/SpecialtyPage'
import CaseStudyPage from '../../components/CaseStudyPage'
import PrivacyPage from '../../components/PrivacyPage'
import { JsonLd, collectionSchema, homeSchema, projectSchema } from '../../lib/seo'

const specialtyViews: SpecialtyView[] = ['web', 'embedded', 'ai', 'projects', 'cv']
type Props = { params: Promise<{ slug: string[] }> }

// Static, cacheable HTML for every page (fast first byte = better Core Web Vitals and crawl budget).
// New pages published from the admin Studio are rendered on first request and then cached.
export const revalidate = 300
export const dynamicParams = true
export function generateStaticParams() {
  const slugs: string[][] = []
  for (const lang of ['en', 'ar']) {
    slugs.push([lang])
    for (const view of specialtyViews) slugs.push([lang, view])
    slugs.push([lang, 'privacy'])
    for (const project of content.projects.filter((p) => p.status === 'published')) slugs.push([lang, 'work', project.id])
  }
  return slugs.map((slug) => ({ slug }))
}
const siteBase = () => process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed4k4.vercel.app'


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const active = await fetchPublished() ?? content
  const lang = slug[0] === 'ar' ? 'ar' : 'en'
  const view = specialtyViews.includes(slug[1] as SpecialtyView) ? slug[1] as SpecialtyView : undefined
  const project = slug[1] === 'work' ? active.projects.find(p => p.id === slug[2] && p.status === 'published') : undefined
  const pageNames = {
    en: { web: 'Web Engineering', embedded: 'Embedded Systems & IoT', ai: 'AI & Automation', projects: 'Selected Engineering Projects', cv: 'CV Downloads' },
    ar: { web: 'هندسة الويب', embedded: 'الأنظمة المدمجة وإنترنت الأشياء', ai: 'الذكاء الاصطناعي والأتمتة', projects: 'المشاريع الهندسية', cv: 'تحميل السيرة الذاتية' },
  }
  const viewTitles = {
    en: { web: 'Full-Stack Web Developer in Cairo: Next.js Platforms', embedded: 'Embedded Systems & IoT Engineer: ESP32, Arduino, AVR', ai: 'AI & Automation Projects: Chatbots, Workflows, Vision', projects: 'Engineering Projects: Web, Embedded & Robotics', cv: 'CV: Computer Engineering, Web & Embedded' },
    ar: { web: 'مطور ويب متكامل في القاهرة: منصات Next.js', embedded: 'مهندس أنظمة مدمجة وIoT: ESP32 وArduino وAVR', ai: 'مشاريع الذكاء الاصطناعي والأتمتة', projects: 'مشاريع هندسية: ويب وأنظمة مدمجة وروبوتات', cv: 'السيرة الذاتية: هندسة حاسبات وويب وأنظمة مدمجة' },
  }
  const privacy = slug[1] === 'privacy' && slug.length === 2
  const known = slug.length === 1 || privacy || (view && slug.length === 2) || (project && slug.length === 3)
  if ((slug[0] !== 'en' && slug[0] !== 'ar') || !known) return { title: { absolute: 'Page not found' }, robots: { index: false, follow: false } }
  const brand = lang === 'ar' ? 'أحمد عادل فكري' : 'Ahmed Adel Fekry'
  const category = project ? active.categories.find((k) => k.id === project.categoryId) : undefined
  const title = privacy ? (lang === 'ar' ? 'سياسة الخصوصية والكوكيز' : 'Privacy & Cookie Policy') + ` | ${brand}` : project
    ? `${tr(project.title, lang)}${category ? `: ${tr(category.name, lang)}` : ''} | ${brand}`
    : view ? `${viewTitles[lang][view]} | ${brand}` : tr(active.seo.title, lang)
  const descriptions = {
    en: { web: 'Full-stack web platforms, business systems, e-commerce, secure learning products and data-driven applications.', embedded: 'Embedded firmware, Arduino, AVR, ESP32, IoT, PCB-oriented hardware and robotics prototypes.', ai: 'AI-assisted product workflows, intelligent automation, computer configuration and edge-AI research.', projects: 'A curated portfolio of web, AI, embedded, IoT, hardware and robotics engineering projects.', cv: 'Download the comprehensive, Web Developer, and Embedded Systems CV versions in PDF and editable Word formats.' },
    ar: { web: 'منصات Full-Stack وأنظمة أعمال وتجارة إلكترونية ومنتجات تعليمية وتطبيقات تعتمد على البيانات.', embedded: 'Firmware وArduino وAVR وESP32 وإنترنت الأشياء والهاردوير وتصميم PCB ونماذج الروبوتات.', ai: 'تطبيقات مدعومة بالذكاء الاصطناعي والأتمتة الذكية وتجميع الحواسيب وأبحاث Edge AI.', projects: 'ملف أعمال منظم لمشروعات الويب والذكاء الاصطناعي والأنظمة المدمجة وإنترنت الأشياء والهاردوير والروبوتات.', cv: 'تحميل نسخ PDF وWord من السيرة الذاتية الشاملة وسيرة مطور الويب وسيرة الأنظمة المدمجة.' },
  }
  const description = privacy ? (lang === 'ar' ? 'ما الذي تجمعه إحصاءات الموقع وما الذي لا تجمعه، والكوكيز، ومدة الاحتفاظ وطريقة حذف بياناتك.' : 'What the site statistics collect and never collect, cookies and storage, retention, and how to delete your data.') : project ? tr(project.summary, lang) : view ? descriptions[lang][view] : tr(active.seo.description, lang)
  const canonicalPath = `/${slug.join('/') || 'en'}`
  const localizedPath = (language: 'en' | 'ar') => `/${language}${slug.slice(1).length ? `/${slug.slice(1).join('/')}` : ''}`
  const siteUrl = siteBase()
  const image = new URL(active.seo.ogImage || '/og.png', siteUrl).toString()
  return {
    title: { absolute: title },
    description,
    keywords: tr(active.seo.keywords, lang).split(',').map(x => x.trim()).filter(Boolean),
    alternates: { canonical: canonicalPath, languages: { en: localizedPath('en'), ar: localizedPath('ar'), 'x-default': localizedPath('en') } },
    openGraph: {
      type: project ? 'article' : 'website',
      locale: lang === 'ar' ? 'ar_EG' : 'en_US',
      alternateLocale: lang === 'ar' ? ['en_US'] : ['ar_EG'],
      title,
      description,
      url: new URL(canonicalPath, siteUrl).toString(),
      siteName: active.identity.nickname.en,
      images: [{ url: image, width: 1200, height: 630, alt: `${active.identity.name.en} portfolio` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    robots: { index: true, follow: true },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (slug[0] !== 'en' && slug[0] !== 'ar') notFound()
  const lang = slug[0] === 'ar' ? 'ar' : 'en'
  const active = await fetchPublished() ?? content
  const base = siteBase().replace(/\/$/, '')
  if (slug[1] === 'privacy' && slug.length === 2) return <PrivacyPage lang={lang} data={active} />
  if (slug.length === 1) return <><JsonLd data={homeSchema(base, lang, active)} /><HomeView lang={lang} data={active} /></>
  const view = specialtyViews.includes(slug[1] as SpecialtyView) ? slug[1] as SpecialtyView : undefined
  if (view && slug.length === 2) return <><JsonLd data={collectionSchema(base, lang, view, active)} /><SpecialtyPage lang={lang} view={view} data={active} /></>
  if (slug[1] === 'work' && slug.length === 3) {
    const project = active.projects.find((p) => p.id === slug[2] && p.status === 'published')
    if (project) return <><JsonLd data={projectSchema(base, lang, project, active)} /><CaseStudyPage lang={lang} data={active} project={project} /></>
  }
  notFound()
}
