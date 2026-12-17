// Run: node --test tests/   (Node >= 22.18: TypeScript is stripped natively; imports are copied with .ts extensions into a temp dir)
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const dir = mkdtempSync(join(tmpdir(), 'an-'))
for (const f of ['analytics-core', 'analytics-client']) writeFileSync(join(dir, f + '.ts'), readFileSync(new URL(`../lib/${f}.ts`, import.meta.url), 'utf8').replace(/from '\.\/analytics-core'/g, "from './analytics-core.ts'"))
const core = await import(pathToFileURL(join(dir, 'analytics-core.ts')).href)
const client = await import(pathToFileURL(join(dir, 'analytics-client.ts')).href)
const ev = (o = {}) => ({ event_id: '11111111-1111-4111-8111-111111111111', name: 'page_view', path: '/en/work/x?token=abc#frag', sid: 'a'.repeat(24), vid: 'b'.repeat(32), channel: 'google_organic', ...o })

test('validateEvent strips query/hash and derives locale + category', () => {
  const e = core.validateEvent(ev())
  assert.equal(e.path, '/en/work/x'); assert.equal(e.locale, 'en'); assert.equal(e.event_category, 'navigation')
})
test('validateEvent rejects bad input', () => {
  for (const bad of [null, 'x', ev({ event_id: 'nope' }), ev({ name: 'hack' }), ev({ path: 'en' }), ev({ path: '/' + 'a'.repeat(300) }), ev({ sid: 'short' }), ev({ path: '/a<script>' })]) assert.equal(core.validateEvent(bad), null)
})
test('props whitelist drops form-like keys and scrubs messages', () => {
  const e = core.validateEvent(ev({ name: 'js_error', props: { message: 'fail at https://x.com/a?token=SECRETSECRETSECRETSECRETSECRET1234 for me@mail.com', password: 'p', email: 'a@b.c', project: 'p1' } }))
  assert.deepEqual(Object.keys(e.props).sort(), ['message', 'project'])
  assert.ok(!/SECRET|me@mail|token=/.test(e.props.message), e.props.message)
})
test('numeric fields are clamped and only kept on their event type', () => {
  assert.equal(core.validateEvent(ev({ name: 'engagement', ms: 9e9 })).engagement_ms, 1_800_000)
  assert.equal(core.validateEvent(ev({ name: 'page_view', ms: 5 })).engagement_ms, null)
  assert.equal(core.validateEvent(ev({ name: 'scroll_depth', scroll: 250 })).scroll_pct, 100)
})
test('channel classification', () => {
  const c = core.classifyChannel
  assert.equal(c(null, null, null, 'ahmed4k4.vercel.app'), 'direct')
  assert.equal(c('www.google.com.eg', null, null, 'x'), 'google_organic')
  assert.equal(c('www.linkedin.com', null, null, 'x'), 'linkedin')
  assert.equal(c('lnkd.in', null, null, 'x'), 'linkedin')
  assert.equal(c('github.com', null, null, 'x'), 'github')
  assert.equal(c('chatgpt.com', null, null, 'x'), 'ai_assistant')
  assert.equal(c('t.co', null, null, 'x'), 'social')
  assert.equal(c('some-blog.dev', null, null, 'x'), 'referral')
  assert.equal(c('google.com', 'newsletter', 'email', 'x'), 'campaign')
  assert.equal(c('ahmed4k4.vercel.app', null, null, 'ahmed4k4.vercel.app'), 'direct')
})
test('bots are detected, real browsers are not', () => {
  for (const ua of ['Googlebot/2.1 (+http://www.google.com/bot.html)', 'Mozilla/5.0 (X11) HeadlessChrome/120', 'curl/8.4.0', 'Lighthouse', '', null]) assert.equal(core.isBot(ua), true, String(ua))
  assert.equal(core.isBot('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'), false)
  assert.equal(core.isBot('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'), false)
})
test('device parsing', () => {
  assert.deepEqual(core.parseDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit Safari'), { device: 'mobile', os: 'iOS', browser: 'Safari' })
  assert.equal(core.parseDevice('Mozilla/5.0 (Linux; Android 13; SM-T500) AppleWebKit Chrome/120 Safari').device, 'tablet')
  assert.deepEqual(core.parseDevice('Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537 Edg/120'), { device: 'desktop', os: 'Windows', browser: 'Edge' })
})
test('cv file description and origin check', () => {
  assert.deepEqual(core.describeCvFile('Ahmed-Adel-Web-Developer-CV.pdf'), { variant: 'web', format: 'pdf' })
  assert.deepEqual(core.describeCvFile('Ahmed-Adel-Embedded-Systems-CV.docx'), { variant: 'embedded', format: 'docx' })
  assert.deepEqual(core.describeCvFile('Ahmed-Adel-Fekry-Abdelkader-CV.pdf'), { variant: 'comprehensive', format: 'pdf' })
  assert.equal(core.originAllowed('https://ahmed4k4.vercel.app', 'https://ahmed4k4.vercel.app'), true)
  assert.equal(core.originAllowed('https://evil.example', 'https://ahmed4k4.vercel.app'), false)
  assert.equal(core.originAllowed('http://localhost:3000', 'https://ahmed4k4.vercel.app'), true)
})
const a = (href, extra = {}) => ({ getAttribute: () => href, dataset: extra.dataset || {}, hreflang: extra.hreflang || '', hasAttribute: (n) => n === 'hreflang' && !!extra.hreflang, closest: (sel) => (extra.closest && sel.includes(extra.closest) ? {} : null), classList: { contains: (c) => (extra.cls || []).includes(c) } })
const here = 'https://ahmed4k4.vercel.app/en'
test('click classification', () => {
  const k = (el) => client.classifyClick(el, here)
  assert.equal(k(a('/api/cv/Ahmed-Adel-Web-Developer-CV.pdf')).name, 'cv_download_click')
  assert.equal(k(a('/api/cv/Ahmed-Adel-Web-Developer-CV.pdf')).props.variant, 'web')
  assert.equal(k(a('/cv/Ahmed-Adel-Embedded-Systems-CV.docx')).props.format, 'docx')
  assert.equal(k(a('mailto:me@x.com')).name, 'email_click')
  assert.equal(k(a('https://github.com/ahmed4k4/repo')).props.target, 'github.com/ahmed4k4/repo')
  assert.equal(k(a('https://www.linkedin.com/in/ahmed-adel-4k4')).name, 'linkedin_click')
  assert.equal(k(a('https://www.facebook.com/x')).name, 'social_click')
  assert.equal(k(a('https://example.org/')).name, 'outbound_click')
  assert.equal(k(a('https://wa.me/20100')).props.kind, 'whatsapp')
  assert.equal(k(a('/ar', { hreflang: 'ar' })).name, 'language_switch')
  assert.equal(k(a('/en/work/archai-hub')).props.project, 'archai-hub')
  assert.equal(k(a('https://github.com/a/b', { dataset: { track: 'project_click', project: 'p', kind: 'external' } })).props.kind, 'external')
  assert.equal(k(a('/en/projects', { closest: '.site-nav' })).name, 'nav_click')
  assert.equal(k(a('/en/cv', { cls: ['btn'] })).name, 'cta_click')
  assert.equal(k(a('/en/some-text-link')), null)
})
