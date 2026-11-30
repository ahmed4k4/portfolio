import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { content, tr } from '../../src/core/src'
import { fetchPublished } from '../../lib/remote'
import ClientOnlyPortfolio from '../../components/ClientOnlyPortfolio'
import HomeView from '../../components/HomeView'
import SpecialtyPage, { type SpecialtyView } from '../../components/SpecialtyPage'
import CaseStudyPage from '../../components/CaseStudyPage'

type Props = { params: Promise<{ slug: string[] }>; searchParams?: Promise<Record<string, string | string[] | undefined>> }
const siteBase = () => process.env.NEXT_PUBLIC_SITE_URL || content.seo.siteUrl || 'https://ahmed4k4.vercel.app'

const specialtyViews: SpecialtyView[] = ['web', 'embedded', 'ai', 'projects', 'cv']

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
  const title = project ? tr(project.title, lang) : view ? `${pageNames[lang][view]} — ${active.identity.name[lang]}` : tr(active.seo.title, lang)
  const descriptions = {
    en: { web: 'Full-stack web platforms, business systems, e-commerce, secure learning products and data-driven applications.', embedded: 'Embedded firmware, Arduino, AVR, ESP32, IoT, PCB-oriented hardware and robotics prototypes.', ai: 'AI-assisted product workflows, intelligent automation, computer configuration and edge-AI research.', projects: 'A curated portfolio of web, AI, embedded, IoT, hardware and robotics engineering projects.', cv: 'Download the comprehensive, Web Developer, and Embedded Systems CV versions in PDF and editable Word formats.' },
    ar: { web: 'منصات Full-Stack وأنظمة أعمال وتجارة إلكترونية ومنتجات تعليمية وتطبيقات تعتمد على البيانات.', embedded: 'Firmware وArduino وAVR وESP32 وإنترنت الأشياء والهاردوير وتصميم PCB ونماذج الروبوتات.', ai: 'تطبيقات مدعومة بالذكاء الاصطناعي والأتمتة الذكية وتجميع الحواسيب وأبحاث Edge AI.', projects: 'ملف أعمال منظم لمشروعات الويب والذكاء الاصطناعي والأنظمة المدمجة وإنترنت الأشياء والهاردوير والروبوتات.', cv: 'تحميل نسخ PDF وWord من السيرة الذاتية الشاملة وسيرة مطور الويب وسيرة الأنظمة المدمجة.' },
  }
  const description = project ? tr(project.summary, lang) : view ? descriptions[lang][view] : tr(active.seo.description, lang)
  const canonicalPath = `/${slug.join('/') || 'en'}`
  const localizedPath = (language: 'en' | 'ar') => `/${language}${slug.slice(1).length ? `/${slug.slice(1).join('/')}` : ''}`
  const siteUrl = siteBase()
  const image = new URL(active.seo.ogImage || '/og.png', siteUrl).toString()
  return {
    title,
    description,
    keywords: tr(active.seo.keywords, lang).split(',').map(x => x.trim()).filter(Boolean),
    alternates: { canonical: canonicalPath, languages: { en: localizedPath('en'), ar: localizedPath('ar') } },
    openGraph: {
      type: 'website',
      locale: lang === 'ar' ? 'ar_EG' : 'en_US',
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

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params
  if (slug[0] !== 'en' && slug[0] !== 'ar') notFound()
  const lang = slug[0] === 'ar' ? 'ar' : 'en'
  const active = await fetchPublished() ?? content
  if (slug.length === 1) {
    const preview = searchParams ? 'preview' in await searchParams : false
    return preview ? <ClientOnlyPortfolio initialLang={lang} initial={active} /> : <HomeView lang={lang} data={active} />
  }
  const view = specialtyViews.includes(slug[1] as SpecialtyView) ? slug[1] as SpecialtyView : undefined
  if (view && slug.length === 2) return <SpecialtyPage lang={lang} view={view} data={active} />
  if (slug[1] === 'work' && slug.length === 3) {
    const project = active.projects.find((p) => p.id === slug[2] && p.status === 'published')
    if (project) return <CaseStudyPage lang={lang} data={active} project={project} />
  }
  notFound()
}
