// Post-build: writes real HTML (head, JSON-LD, readable content) for every page + sitemap/robots, so crawlers don't depend on JS.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), dist = join(root, 'dist'), repo = join(root, '..', '..')
const parseEnv = (p) => (existsSync(p) ? Object.fromEntries(readFileSync(p, 'utf8').split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()])) : {})
const env = { ...parseEnv(join(repo, '.env')), ...process.env }
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m])
const tr = (v, l) => (v && (v[l] || v.en)) || ''

async function load() {
  const u = env.NEXT_PUBLIC_SUPABASE_URL, k = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (u && k) {
    try {
      const r = await fetch(`${u}/rest/v1/site_published?site_id=eq.main&select=content`, { headers: { apikey: k }, signal: AbortSignal.timeout(8000) })
      const rows = r.ok ? await r.json() : []
      if (rows[0]?.content?.identity) { console.log('prerender: content from Supabase (published)'); return rows[0].content }
    } catch { /* fall through */ }
  }
  console.log('prerender: content from bundled site.json')
  return JSON.parse(readFileSync(join(repo, 'packages/core/content/site.json'), 'utf8'))
}
const c = await load()
c.identity.handle ??= ''
c.seo = { keywords: { en: '', ar: '' }, siteUrl: '', ogImage: '/og.png', googleVerification: '', bingVerification: '', ...c.seo }
const base = (env.SITE_URL || c.seo?.siteUrl || '').replace(/\/$/, '')
if (!base) console.warn('prerender: SITE_URL missing -> canonical/hreflang/sitemap skipped')
const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : base ? base + (u.startsWith('/') ? u : '/' + u) : u)
const tpl = readFileSync(join(dist, 'index.html'), 'utf8')
const assets = existsSync(join(dist, 'assets')) ? readdirSync(join(dist, 'assets')) : []
const fontFor = (lang) => [/^bricolage-grotesque-latin-wght-normal.*\.woff2$/, /^geist-latin-wght-normal.*\.woff2$/, ...(lang === 'ar' ? [/^alexandria-arabic-wght-normal.*\.woff2$/] : [])].map((re) => assets.find((f) => re.test(f))).filter(Boolean)
const published = c.projects.filter((p) => p.status === 'published')
const catName = (id, l) => tr(c.categories.find((k) => k.id === id)?.name, l) || id
const personal = c.links.filter((l) => l.group === 'personal' && /^https?:/.test(l.url) && !/wa\.me|whatsapp/.test(l.url)).map((l) => l.url)
const archai = c.links.filter((l) => l.group === 'archai')
const archaiUrl = archai.find((l) => l.label === 'Website')?.url
const now = new Date().toISOString().slice(0, 10)
const pid = (b) => `${base || ''}#${b}`

function graph(lang, page) {
  const name = tr(c.identity.name, 'en'), handle = c.identity.handle
  const home = `${base}/${lang}`
  const role = tr(c.identity.role, 'en') || 'Computer Engineering Student and Developer'
  const person = { '@type': 'Person', '@id': pid('person'), name, alternateName: [tr(c.identity.name, 'ar'), handle, `${name} — ${role}`].filter(Boolean), jobTitle: role, description: tr(c.identity.bio, lang),
    ...(c.identity.photo ? { image: abs(c.identity.photo) } : {}), ...(base ? { url: `${base}/en` } : {}), sameAs: personal, knowsAbout: [...new Set(c.skills.map((s) => s.name))],
    worksFor: { '@id': pid('org') }, address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
    ...(c.education[0] ? { alumniOf: { '@type': 'EducationalOrganization', name: tr(c.education[0].place, 'en') } } : {}) }
  const org = { '@type': 'Organization', '@id': pid('org'), name: 'Archai Solutions', description: 'Archai Solutions builds custom apps, websites & AI solutions to grow your business.', ...(archaiUrl ? { url: archaiUrl } : {}), sameAs: archai.map((l) => l.url).filter((u) => /^https?:/.test(u) && !/wa\.me/.test(u)), founder: { '@id': pid('person') } }
  const site = { '@type': 'WebSite', '@id': pid('website'), name: handle ? `${name} (${handle})` : name, inLanguage: ['en', 'ar'], publisher: { '@id': pid('person') }, ...(base ? { url: `${base}/en` } : {}) }
  const g = [person, org, site]
  if (page.kind === 'home') g.push({ '@type': 'ProfilePage', '@id': pid(`page-${lang}`), name: page.title, description: page.desc, inLanguage: lang, dateModified: now, mainEntity: { '@id': pid('person') }, isPartOf: { '@id': pid('website') }, ...(base ? { url: home } : {}) })
  else {
    const p = page.project
    g.push({ '@type': 'CreativeWork', '@id': pid(`work-${p.id}-${lang}`), name: tr(p.title, lang), description: tr(p.summary, lang), inLanguage: lang, keywords: p.tags.join(', '), genre: catName(p.categoryId, lang), author: { '@id': pid('person') }, isPartOf: { '@id': pid('website') }, ...(base ? { url: `${home}/work/${p.id}` } : {}) })
    g.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: tr(c.identity.name, lang), ...(base ? { item: home } : {}) }, { '@type': 'ListItem', position: 2, name: tr(p.title, lang), ...(base ? { item: `${home}/work/${p.id}` } : {}) }] })
  }
  return { '@context': 'https://schema.org', '@graph': g }
}
const L = { en: { skills: 'Technical expertise', exp: 'Experience', work: 'Projects', edu: 'Education', svc: 'Services', ach: 'Achievements', contact: 'Contact & links', stack: 'Stack', role: 'Role', problem: 'Problem', solution: 'Solution', architecture: 'Architecture', result: 'Result' },
  ar: { skills: 'الخبرات التقنية', exp: 'الخبرة', work: 'المشاريع', edu: 'التعليم', svc: 'الخدمات', ach: 'الإنجازات', contact: 'التواصل والروابط', stack: 'التقنيات', role: 'دوري', problem: 'المشكلة', solution: 'الحل', architecture: 'المعمارية', result: 'النتيجة' } }
const li = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`
function body(lang, page) {
  const t = L[lang], n = tr(c.identity.name, lang)
  if (page.kind === 'project') {
    const p = page.project, cs = p.caseStudy
    return `<main><nav><a href="/${lang}">${esc(n)}</a></nav><h1>${esc(tr(p.title, lang))}</h1><p>${esc(tr(p.summary, lang))}</p><p>${t.stack}: ${esc(p.tags.join(', '))}</p>${['role', 'problem', 'solution', 'architecture', 'result'].map((k) => (tr(cs[k], lang) ? `<h2>${t[k]}</h2><p>${esc(tr(cs[k], lang))}</p>` : '')).join('')}</main>`
  }
  return `<header><h1>${esc(n)} (${esc(c.identity.handle)})</h1><p>${esc(tr(c.identity.role, lang))}</p><p>${esc(tr(c.identity.tagline, lang))}</p></header><main><section><p>${esc(tr(c.identity.bio, lang))}</p></section>
<section><h2>${t.skills}</h2>${li(c.skills.map((s) => esc(s.name)))}</section>
<section><h2>${t.exp}</h2>${li(c.experience.map((e) => `${esc(tr(e.role, lang))} — ${esc(e.company)} (${esc(tr(e.period, lang))}): ${esc(tr(e.summary, lang))}`))}</section>
<section><h2>${t.work}</h2>${li(published.map((p) => `<a href="/${lang}/work/${p.id}">${esc(tr(p.title, lang))}</a> — ${esc(tr(p.summary, lang))}`))}</section>
<section><h2>${t.svc}</h2>${li(c.services.map((s) => `${esc(tr(s.title, lang))}: ${esc(tr(s.summary, lang))}`))}</section>
<section><h2>${t.edu}</h2>${li(c.education.map((e) => `${esc(tr(e.title, lang))}, ${esc(tr(e.place, lang))} (${esc(tr(e.period, lang))})`))}</section>
<section><h2>${t.ach}</h2>${li(c.achievements.map((a) => esc(tr(a.title, lang))))}</section>
<section><h2>${t.contact}</h2>${li(c.links.map((l) => `<a href="${esc(l.url)}" rel="noopener">${esc(l.label)}${l.group === 'archai' ? ' (Archai)' : ''}</a>`))}</section></main>`
}
function render(lang, page, path, opts = {}) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr', other = lang === 'en' ? 'ar' : 'en'
  const title = page.title, desc = page.desc, url = base ? base + path : '', img = abs(c.seo.ogImage || '/og.png')
  const alt = (p) => (base ? ['en', 'ar'].map((l) => `<link rel="alternate" hreflang="${l}" href="${base}${p(l)}"/>`).join('') + `<link rel="alternate" hreflang="x-default" href="${base}${p('en')}"/>` : '')
  const pagePath = (l) => (page.kind === 'home' ? `/${l}` : `/${l}/work/${page.project.id}`)
  const m = (a, b) => `<meta ${a} content="${esc(b)}"/>`
  const nameParts = tr(c.identity.name, 'en').split(/\s+/).filter(Boolean)
  const head = [
    opts.noindex ? m('name="robots"', 'noindex,nofollow') : m('name="robots"', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'),
    base && !opts.noindex ? `<link rel="canonical" href="${esc(url)}"/>${alt(pagePath)}` : '',
    c.seo.keywords && tr(c.seo.keywords, lang) ? m('name="keywords"', tr(c.seo.keywords, lang)) : '', m('name="author"', tr(c.identity.name, 'en')),
    c.seo.googleVerification ? m('name="google-site-verification"', c.seo.googleVerification) : '', c.seo.bingVerification ? m('name="msvalidate.01"', c.seo.bingVerification) : '',
    m('property="og:type"', page.kind === 'home' ? 'profile' : 'website'), m('property="og:site_name"', (c.identity.handle ? `${tr(c.identity.name, 'en')} (${c.identity.handle})` : tr(c.identity.name, 'en'))), m('property="og:title"', title), m('property="og:description"', desc), url ? m('property="og:url"', url) : '',
    m('property="og:locale"', lang === 'ar' ? 'ar_AR' : 'en_US'), m('property="og:locale:alternate"', other === 'ar' ? 'ar_AR' : 'en_US'),
    img ? m('property="og:image"', img) + m('property="og:image:width"', '1200') + m('property="og:image:height"', '630') + m('property="og:image:alt"', `${tr(c.identity.name, 'en')} — ${tr(c.identity.role, 'en')}`) : '',
    ...(page.kind === 'home' ? [m('property="profile:first_name"', nameParts[0] || ''), m('property="profile:last_name"', nameParts.slice(1).join(' ')), m('property="profile:username"', c.identity.handle)] : []),
    m('name="twitter:card"', 'summary_large_image'), m('name="twitter:title"', title), m('name="twitter:description"', desc), img ? m('name="twitter:image"', img) : '',
    ...fontFor(lang).map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin/>`),
    page.kind === 'home' && c.identity.photo ? `<link rel="preload" as="image" href="${esc(c.identity.photo)}" fetchpriority="high"/>` : '',
    env.NEXT_PUBLIC_SUPABASE_URL ? `<link rel="preconnect" href="${esc(env.NEXT_PUBLIC_SUPABASE_URL)}" crossorigin/>` : '',
    '<style>.pre{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style>',
    opts.noindex ? '' : `<script type="application/ld+json">${JSON.stringify(graph(lang, page)).replace(/</g, '\\u003c')}</script>`,
  ].join('')
  return tpl.replace(/<html lang="[^"]*"[^>]*>/, `<html lang="${lang}" dir="${dir}">`).replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}"/>`)
    .replace('</head>', head + '</head>').replace('<div id="root"></div>', `<div id="root"><div class="pre">${body(lang, page)}</div></div>`)
}
const write = (rel, html) => { const f = join(dist, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html) }
const home = (l) => ({ kind: 'home', title: tr(c.seo.title, l), desc: tr(c.seo.description, l) })
const proj = (l, p) => ({ kind: 'project', project: p, title: `${tr(p.title, l)} — ${tr(c.identity.name, l)}`, desc: tr(p.summary, l) })
let count = 0
for (const l of ['en', 'ar']) {
  write(`${l}/index.html`, render(l, home(l), `/${l}`)); count++
  for (const p of published) { write(`${l}/work/${p.id}/index.html`, render(l, proj(l, p), `/${l}/work/${p.id}`)); count++ }
}
write('index.html', render('en', home('en'), '/en')) // "/" serves English; canonical points to /en
write('404.html', render('en', home('en'), '/404', { noindex: true }))
if (base) {
  const urls = ['en', 'ar'].flatMap((l) => [`/${l}`, ...published.map((p) => `/${l}/work/${p.id}`)])
  const alt = (p) => { const [, l, ...rest] = p.split('/'); const o = (x) => `${base}/${x}${rest.length ? '/' + rest.join('/') : ''}`; return `<xhtml:link rel="alternate" hreflang="en" href="${o('en')}"/><xhtml:link rel="alternate" hreflang="ar" href="${o('ar')}"/><xhtml:link rel="alternate" hreflang="x-default" href="${o('en')}"/>`.replace(l, l) }
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map((p) => `<url><loc>${base}${p}</loc><lastmod>${now}</lastmod><changefreq>${p.includes('/work/') ? 'monthly' : 'weekly'}</changefreq><priority>${p.includes('/work/') ? '0.7' : p === '/en' ? '1.0' : '0.9'}</priority>${alt(p)}</url>`).join('\n')}\n</urlset>\n`)
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`)
}
console.log(`prerender: ${count + 2} pages${base ? ' + sitemap.xml + robots.txt' : ''} (base: ${base || 'none'})`)
