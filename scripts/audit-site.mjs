#!/usr/bin/env node
// Technical indexing audit of a live site (production or staging). Zero dependencies.
//   node scripts/audit-site.mjs https://ahmed4k4.vercel.app [--out audit-report.md] [--outbound]
// It fetches robots.txt + sitemap.xml, every sitemap URL and the known routes, and reports per URL: status, redirects,
// robots meta / X-Robots-Tag, canonical, hreflang, title/description/H1, JSON-LD validity, internal inbound links, sitemap membership.
// It reports TECHNICAL indexability only. Whether Google has indexed a URL can only be read from Search Console (URL Inspection).
import { writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const base = (args.find((a) => /^https?:\/\//.test(a)) || 'https://ahmed4k4.vercel.app').replace(/\/$/, '')
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : ''
const checkOutbound = args.includes('--outbound')
const UA = 'Mozilla/5.0 (compatible; SiteAudit/1.0)'
const get = async (url, init = {}) => { try { return await fetch(url, { redirect: 'manual', headers: { 'user-agent': UA, ...(init.headers || {}) }, signal: AbortSignal.timeout(20000), ...init }) } catch (e) { return { status: 0, headers: new Headers(), text: async () => '', error: e.message } } }
const follow = async (url) => { const hops = []; let cur = url; for (let i = 0; i < 6; i++) { const r = await get(cur); if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { hops.push(r.status); cur = new URL(r.headers.get('location'), cur).toString() } else return { r, final: cur, hops } } return { r: { status: 0, headers: new Headers(), text: async () => '' }, final: cur, hops, loop: true } }
const attr = (tag, name) => (new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag) || [])[2] ?? (new RegExp(`${name}\\s*=\\s*'([^']*)'`, 'i').exec(tag) || [])[1]
const tags = (html, re) => [...html.matchAll(re)].map((m) => m[0])
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')

function analyse(html) {
  const metas = tags(html, /<meta\b[^>]*>/gi), links = tags(html, /<link\b[^>]*>/gi)
  const meta = (n) => decode(attr(metas.find((m) => new RegExp(`name\\s*=\\s*["']${n}["']`, 'i').test(m)) || '', 'content') || '')
  const canonical = decode(attr(links.find((l) => /rel\s*=\s*["']canonical["']/i.test(l)) || '', 'href') || '')
  const hreflang = links.filter((l) => /rel\s*=\s*["']alternate["']/i.test(l) && /hreflang/i.test(l)).map((l) => `${attr(l, 'hreflang')}=${decode(attr(l, 'href'))}`)
  const icons = links.filter((l) => /rel\s*=\s*["'](shortcut )?icon["']|apple-touch-icon|manifest/i.test(l)).map((l) => decode(attr(l, 'href')))
  const title = decode((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '').trim()
  const h1 = tags(html, /<h1\b[\s\S]*?<\/h1>/gi).map((h) => h.replace(/<[^>]+>/g, '').trim())
  const ld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => { try { return { ok: true, data: JSON.parse(m[1]) } } catch { return { ok: false } } })
  const types = ld.flatMap((x) => (x.ok ? (Array.isArray(x.data) ? x.data : [x.data]).flatMap((o) => [].concat(o['@type'] || [])) : []))
  const anchors = [...html.matchAll(/<a\b[^>]*href\s*=\s*"([^"]+)"/gi)].map((m) => decode(m[1]))
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  return { title, description: meta('description'), robots: meta('robots'), canonical, hreflang, icons, h1, jsonldBad: ld.filter((x) => !x.ok).length, types, anchors, words: text.split(' ').filter(Boolean).length }
}

const robotsRes = await follow(`${base}/robots.txt`)
const robots = await robotsRes.r.text()
const disallow = robots.split('\n').filter((l) => /^disallow:/i.test(l)).map((l) => l.split(':')[1].trim()).filter(Boolean)
const blocked = (path) => disallow.some((d) => path.startsWith(d))
const smRes = await follow(`${base}/sitemap.xml`)
const sitemapXml = await smRes.r.text()
const smUrls = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({ loc: decode((/<loc>(.*?)<\/loc>/.exec(m[1]) || [])[1]), lastmod: (/<lastmod>(.*?)<\/lastmod>/.exec(m[1]) || [])[1] || '' }))
const lastmods = new Set(smUrls.map((u) => u.lastmod))
const known = ['/', '/en', '/ar', '/en/privacy', '/ar/privacy', '/admin', '/this-page-should-404', '/favicon.ico', '/site.webmanifest']
const urls = [...new Set([...smUrls.map((u) => u.loc), ...known.map((p) => base + p)])]
const inbound = new Map(), pages = []
for (const url of urls) {
  const { r, final, hops, loop } = await follow(url)
  const ct = r.headers.get('content-type') || ''
  const html = ct.includes('html') ? await r.text() : ''
  const a = html ? analyse(html) : null
  const path = new URL(url).pathname
  const entry = { url, final, hops, loop, status: r.status, ct, xrobots: r.headers.get('x-robots-tag') || '', a, inSitemap: smUrls.some((u) => u.loc === url), blocked: blocked(path) }
  pages.push(entry)
  for (const href of a?.anchors || []) { try { const t = new URL(href, final); if (t.origin === base) { const k = t.pathname.replace(/\/$/, '') || '/'; inbound.set(k, (inbound.get(k) || 0) + 1) } } catch { /* ignore */ } }
}
const issues = []
const rows = pages.map((p) => {
  const path = new URL(p.url).pathname.replace(/\/$/, '') || '/', a = p.a, list = []
  const noindex = /noindex/i.test(`${a?.robots || ''} ${p.xrobots}`)
  if (p.loop) list.push('redirect loop')
  if (p.status >= 500 || p.status === 0) list.push(`server error ${p.status}`)
  if (p.status === 404 && p.inSitemap) list.push('404 in sitemap')
  if (p.hops.length && p.inSitemap) list.push(`sitemap URL redirects (${p.hops.join('>')})`)
  if (a && p.status === 200) {
    if (!a.title) list.push('missing <title>'); else if (a.title.length > 70) list.push(`long title (${a.title.length})`)
    if (!a.description) list.push('missing meta description'); else if (a.description.length > 170) list.push(`long description (${a.description.length})`)
    if (a.h1.length !== 1) list.push(`H1 count ${a.h1.length}`)
    if (!a.canonical && !noindex) list.push('missing canonical')
    if (a.canonical && !noindex && a.canonical.replace(/\/$/, '') !== p.final.replace(/\/$/, '')) list.push(`canonical -> ${a.canonical}`)
    if (a.jsonldBad) list.push(`${a.jsonldBad} invalid JSON-LD block(s)`)
    if (a.words < 120 && !noindex) list.push(`thin content (${a.words} words)`)
    if (noindex && p.inSitemap) list.push('noindex page listed in sitemap')
    if (p.blocked && noindex) list.push('blocked by robots.txt AND noindex (Google cannot read the noindex)')
    if (!noindex && !p.blocked && !inbound.get(path) && path !== '/' && !/^\/(en|ar)$/.test(path)) list.push('orphan: no internal links point here')
    if (!noindex && !p.inSitemap && /^\/(en|ar)(\/|$)/.test(path)) list.push('indexable but not in sitemap')
  }
  if (path === '/this-page-should-404' && p.status !== 404) list.push(`soft 404 (status ${p.status})`)
  if (path === '/admin' && !(noindex || p.status >= 300)) list.push('admin is indexable')
  issues.push(...list.map((l) => `${p.url}: ${l}`))
  return { url: p.url, status: p.status, final: p.final === p.url ? '' : p.final, indexable: p.status === 200 && !noindex && !p.blocked ? 'yes' : 'no', robotsMeta: a?.robots || '', xrobots: p.xrobots, canonical: a?.canonical || '', hreflang: a?.hreflang.length || 0, sitemap: p.inSitemap ? 'yes' : 'no', inbound: inbound.get(path) || 0, words: a?.words ?? '', schema: [...new Set(a?.types || [])].join('/'), issues: list.join('; ') }
})
const lines = [`# Site audit: ${base}`, `Run: ${new Date().toISOString()}`, '',
  `- robots.txt: status ${robotsRes.r.status}; Disallow: ${disallow.join(', ') || '(none)'}; Sitemap line: ${/^sitemap:/im.test(robots) ? 'yes' : 'MISSING'}`,
  `- sitemap.xml: status ${smRes.r.status}; ${smUrls.length} URLs; distinct lastmod values: ${lastmods.size}${lastmods.size === 1 && smUrls.length > 3 ? ' (identical on every URL: Google will ignore lastmod)' : ''}`, '',
  '| URL | Status | Indexable (technical) | Robots meta | X-Robots-Tag | Canonical | Hreflang | In sitemap | Inbound links | Words | Schema | Issues |', '|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.url} | ${r.status}${r.final ? ` → ${r.final}` : ''} | ${r.indexable} | ${r.robotsMeta} | ${r.xrobots} | ${r.canonical} | ${r.hreflang} | ${r.sitemap} | ${r.inbound} | ${r.words} | ${r.schema} | ${r.issues} |`),
  '', `## Issues (${issues.length})`, ...(issues.length ? issues.map((i) => `- ${i}`) : ['- none']), '',
  'Technical indexability is not Google index status: confirm in Search Console > URL Inspection.']
if (checkOutbound) {
  const ext = new Set(); for (const p of pages) for (const h of p.a?.anchors || []) if (/^https?:\/\//.test(h) && !h.startsWith(base)) ext.add(h)
  lines.push('', '## Outbound links')
  for (const u of ext) { let r = await get(u, { method: 'HEAD', redirect: 'follow' }); if (r.status === 405 || r.status === 403) r = await get(u, { redirect: 'follow' }); lines.push(`- ${r.status} ${u}`) }
}
const report = lines.join('\n')
if (out) writeFileSync(out, report); else console.log(report)
process.exitCode = issues.length ? 1 : 0
