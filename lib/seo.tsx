import type { Content, Lang, Project } from '../src/core/src'
import { tr } from '../src/core/src'
import type { SpecialtyView } from '../components/SpecialtyPage'
import { buildFaq } from './faq'

type Json = Record<string, unknown>

/** Renders one or more schema.org objects as JSON-LD (the `<` escape keeps the payload from closing the tag). */
export function JsonLd({ data }: { data: Json | Json[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

const abs = (base: string, path: string) => { try { return new URL(path, base).toString() } catch { return path } }
const personId = (base: string) => `${base}/#person`
const orgId = (base: string) => `${base}/#archai`

const NAV_LABEL: Record<Lang, Record<SpecialtyView, string>> = {
  en: { web: 'Web Engineering', embedded: 'Embedded Systems & IoT', ai: 'AI & Automation', projects: 'Projects', cv: 'CV' },
  ar: { web: 'هندسة الويب', embedded: 'الأنظمة المدمجة وإنترنت الأشياء', ai: 'الذكاء الاصطناعي والأتمتة', projects: 'المشاريع', cv: 'السيرة الذاتية' },
}

const crumbs = (base: string, items: { name: string; path: string }[]): Json => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: abs(base, item.path) })),
})

/** Person + Archai Solutions + WebSite, emitted once from the root layout. */
export function identitySchema(base: string, c: Content): Json[] {
  const social = c.links.filter((l) => l.group === 'personal' && /^https?:\/\//i.test(l.url) && /github\.com|linkedin\.com|facebook\.com/i.test(l.url)).map((l) => l.url)
  const company = c.links.find((l) => l.group === 'archai' && /^https?:\/\//i.test(l.url) && !/github\.com/i.test(l.url))
  const companyGit = c.links.find((l) => l.group === 'archai' && /github\.com/i.test(l.url))
  return [
    {
      '@context': 'https://schema.org', '@type': 'Person', '@id': personId(base),
      name: c.identity.name.en, givenName: 'Ahmed', familyName: 'Abdelkader',
      alternateName: [...new Set([c.identity.nickname.en, c.identity.handle, 'Ahmed Adel', 'Ahmed Adel Fekry', 'Ahmed Adel Fekry Abdelkader', c.identity.name.ar, 'أحمد عادل', 'أحمد عادل فكري'].filter(Boolean))],
      mainEntityOfPage: `${base}/en`, nationality: { '@type': 'Country', name: 'Egypt' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Modern Academy for Engineering and Technology' },
      url: base, image: abs(base, c.identity.photo || '/uploads/profile.webp'),
      jobTitle: c.identity.role.en, description: c.seo.description.en, email: `mailto:${c.identity.email}`,
      address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
      worksFor: { '@id': orgId(base) }, sameAs: social, knowsAbout: c.skills.map((skill) => skill.name),
    },
    {
      '@context': 'https://schema.org', '@type': 'Organization', '@id': orgId(base), name: 'Archai Solutions',
      ...(company ? { url: company.url } : {}), ...(companyGit ? { sameAs: [companyGit.url] } : {}), founder: { '@id': personId(base) },
    },
    {
      '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${base}/#website`, url: base, name: c.identity.nickname.en, alternateName: [c.identity.name.en, 'Ahmed Adel Fekry', c.identity.name.ar, `${c.identity.nickname.en} Portfolio`],
      description: c.seo.description.en, inLanguage: ['en', 'ar'], publisher: { '@id': personId(base) },
    },
  ]
}

export function homeSchema(base: string, lang: Lang, c: Content): Json[] {
  const nav = (['web', 'embedded', 'ai', 'projects', 'cv'] as SpecialtyView[]).map((v) => ({ '@type': 'SiteNavigationElement', name: NAV_LABEL[lang][v], url: `${base}/${lang}/${v}` }))
  return [...nav.map((n) => ({ '@context': 'https://schema.org', ...n })), {
    '@context': 'https://schema.org', '@type': 'ProfilePage', '@id': `${base}/${lang}#profile`, url: `${base}/${lang}`,
    name: tr(c.seo.title, lang), description: tr(c.seo.description, lang), inLanguage: lang,
    isPartOf: { '@id': `${base}/#website` }, mainEntity: { '@id': personId(base) },
    primaryImageOfPage: abs(base, c.seo.ogImage || '/og.png'),
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${base}/${lang}#faq`, inLanguage: lang,
    mainEntity: buildFaq(c, lang).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }]
}

export function collectionSchema(base: string, lang: Lang, view: SpecialtyView, c: Content): Json[] {
  const name = NAV_LABEL[lang][view]
  const published = c.projects.filter((p) => p.status === 'published')
  return [
    crumbs(base, [{ name: c.identity.nickname.en, path: `/${lang}` }, { name, path: `/${lang}/${view}` }]),
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', url: `${base}/${lang}/${view}`, name: `${name} — ${c.identity.name[lang]}`, inLanguage: lang,
      isPartOf: { '@id': `${base}/#website` }, about: { '@id': personId(base) },
      ...(view === 'projects' ? {
        mainEntity: {
          '@type': 'ItemList', numberOfItems: published.length,
          itemListElement: published.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${base}/${lang}/work/${p.id}`, name: tr(p.title, lang) })),
        },
      } : {}),
    },
  ]
}

export function projectSchema(base: string, lang: Lang, p: Project, c: Content): Json[] {
  const category = c.categories.find((k) => k.id === p.categoryId)
  const url = `${base}/${lang}/work/${p.id}`
  return [
    crumbs(base, [{ name: c.identity.nickname.en, path: `/${lang}` }, { name: NAV_LABEL[lang].projects, path: `/${lang}/projects` }, { name: tr(p.title, lang), path: `/${lang}/work/${p.id}` }]),
    {
      '@context': 'https://schema.org', '@type': /github\.com/i.test(p.url) ? ['CreativeWork', 'SoftwareSourceCode'] : 'CreativeWork', '@id': `${url}#project`, url, name: tr(p.title, lang), headline: tr(p.title, lang),
      description: tr(p.summary, lang), inLanguage: lang, keywords: p.tags.join(', '),
      ...(category ? { genre: tr(category.name, lang) } : {}),
      image: p.gallery.map((src) => abs(base, src)),
      author: { '@id': personId(base) }, creator: { '@id': personId(base) }, isPartOf: { '@id': `${base}/#website` },
      ...(/^https?:\/\//i.test(p.url) ? { sameAs: p.url } : {}),
      ...(/github\.com/i.test(p.url) ? { codeRepository: p.url } : {}),
    },
  ]
}
