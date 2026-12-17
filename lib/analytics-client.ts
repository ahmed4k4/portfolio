/**
 * Browser side of the privacy-first analytics. First-party only: no third-party scripts, no cookies, no fingerprinting.
 *  - visitor id: random value in localStorage (can be erased by the visitor; Do-Not-Track / Global Privacy Control / opt-out disable everything)
 *  - session id: random value in sessionStorage, renewed after 30 minutes without activity
 *  - the page path is sent without query string or hash; typed text, form values and keystrokes are never read
 */
import { EVENT_NAMES, classifyChannel, cleanPath, describeCvFile, type Channel, type EventName } from './analytics-core'

const K = { opt: 'a4k_optout', vid: 'a4k_vid', sid: 'a4k_sid', act: 'a4k_sact', attr: 'a4k_attr', nv: 'a4k_nv' } as const
const SESSION_MS = 30 * 60_000

const store = (kind: 'local' | 'session') => {
  try { return kind === 'local' ? window.localStorage : window.sessionStorage } catch { return null }
}
const get = (kind: 'local' | 'session', key: string) => { try { return store(kind)?.getItem(key) ?? null } catch { return null } }
const set = (kind: 'local' | 'session', key: string, value: string) => { try { store(kind)?.setItem(key, value) } catch { /* storage can be blocked */ } }
const del = (kind: 'local' | 'session', key: string) => { try { store(kind)?.removeItem(key) } catch { /* ignore */ } }

const rand = (bytes = 12) => { const a = new Uint8Array(bytes); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('') }
const uuid = () => (typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : (() => { const h = rand(16); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}` })())

export const untracked = (path: string) => /^\/(admin|preview)(\/|$)/.test(path)

/** Do-Not-Track, Global Privacy Control or the visitor's own opt-out switch everything off. */
export function trackingAllowed(): boolean {
  if (typeof window === 'undefined') return false
  if (get('local', K.opt) === '1') return false
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string }
  if (nav.doNotTrack === '1' || nav.doNotTrack === 'yes' || nav.msDoNotTrack === '1' || (window as unknown as { doNotTrack?: string }).doNotTrack === '1' || nav.globalPrivacyControl === true) return false
  return true
}
export const isOptedOut = () => get('local', K.opt) === '1'
export function setOptOut(value: boolean) {
  if (value) { set('local', K.opt, '1'); flushNow(); del('local', K.vid); del('session', K.sid); del('session', K.attr); queue.length = 0 } else del('local', K.opt)
}
export const getVisitorId = () => get('local', K.vid)

/** Right to erasure: asks the server to delete every stored event for this browser's random id, then forgets the id. */
export async function forgetMe(): Promise<boolean> {
  const vid = getVisitorId()
  let ok = true
  if (vid) { try { ok = (await fetch('/api/collect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ forget: true, vid }) })).ok } catch { ok = false } }
  if (ok) { del('local', K.vid); del('session', K.sid); del('session', K.attr); del('session', K.nv); queue.length = 0 }
  return ok
}

type Attribution = { channel: Channel; ref: string | null; utm_source: string | null; utm_medium: string | null; utm_campaign: string | null }
type Ctx = { sid: string; vid: string; nv: boolean; attr: Attribution; fresh: boolean }
let memVid: string | null = null

function visitor(): { vid: string; created: boolean } {
  let vid = get('local', K.vid)
  if (vid && /^[a-f0-9]{16,48}$/.test(vid)) return { vid, created: false }
  vid = memVid || rand(16); memVid = vid
  set('local', K.vid, vid)
  return { vid, created: true }
}

const clean = (v: string | null, max = 80) => (v ? v.replace(/[^\p{L}\p{N} _.:+\-/]/gu, '').trim().slice(0, max).toLowerCase() || null : null)

function attribution(): Attribution {
  let ref: string | null = null
  try { const h = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; ref = h && h !== location.hostname.toLowerCase() ? h : null } catch { ref = null }
  const q = new URLSearchParams(location.search)
  const utm_source = clean(q.get('utm_source')), utm_medium = clean(q.get('utm_medium')), utm_campaign = clean(q.get('utm_campaign'))
  return { channel: classifyChannel(ref, utm_source, utm_medium, location.hostname), ref, utm_source, utm_medium, utm_campaign }
}

/** Current session context; opens a new session after 30 minutes of inactivity. Returns null when tracking is not allowed. */
function context(touch = true): Ctx | null {
  if (!trackingAllowed() || untracked(location.pathname)) return null
  const now = Date.now()
  let sid = get('session', K.sid)
  const last = Number(get('session', K.act) || 0)
  let fresh = false
  let attr: Attribution | null = null
  if (sid && /^[a-f0-9]{16,48}$/.test(sid) && now - last <= SESSION_MS) { try { attr = JSON.parse(get('session', K.attr) || 'null') as Attribution | null } catch { attr = null } }
  const v = visitor()
  if (!sid || !attr || now - last > SESSION_MS) {
    fresh = true; sid = rand(12); attr = attribution()
    set('session', K.sid, sid); set('session', K.attr, JSON.stringify(attr)); set('session', K.nv, v.created ? '1' : '0')
  }
  if (touch) set('session', K.act, String(now))
  return { sid, vid: v.vid, nv: get('session', K.nv) === '1', attr, fresh }
}

export const getSessionContext = () => { const c = context(false); return c ? { sid: c.sid, channel: c.attr.channel } : null }

type Payload = Record<string, unknown>
const queue: Payload[] = []
let timer: ReturnType<typeof setTimeout> | null = null

function send(events: Payload[], beacon: boolean) {
  const body = JSON.stringify({ events })
  try {
    if (beacon && typeof navigator.sendBeacon === 'function' && navigator.sendBeacon('/api/collect', new Blob([body], { type: 'application/json' }))) return
  } catch { /* fall through to fetch */ }
  try { void fetch('/api/collect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {}) } catch { /* ignore */ }
}
export function flushNow(beacon = false) {
  if (timer) { clearTimeout(timer); timer = null }
  while (queue.length) send(queue.splice(0, 20), beacon)
}
const schedule = () => { if (!timer) timer = setTimeout(() => { timer = null; flushNow() }, 900) }

export function track(name: EventName, extra: { path?: string; props?: Record<string, string | number | boolean | null | undefined>; ms?: number; scroll?: number } = {}) {
  if (!(EVENT_NAMES as readonly string[]).includes(name)) return
  const ctx = context()
  if (!ctx) return
  const path = cleanPath(extra.path ?? location.pathname)
  if (!path) return
  const props: Record<string, string | number | boolean> = {}
  for (const [k, v] of Object.entries(extra.props ?? {})) if (v !== null && v !== undefined) props[k] = v
  queue.push({
    event_id: uuid(), name, path, sid: ctx.sid, vid: ctx.vid, nv: ctx.nv, channel: ctx.attr.channel, ref: ctx.attr.ref,
    utm_source: ctx.attr.utm_source, utm_medium: ctx.attr.utm_medium, utm_campaign: ctx.attr.utm_campaign, props, ms: extra.ms, scroll: extra.scroll,
  })
  if (ctx.fresh && name === 'page_view') queue.unshift({ ...queue[queue.length - 1], event_id: uuid(), name: 'session_start', props: {} })
  if (queue.length >= 15) flushNow(); else schedule()
}

/** Adds the session id, source page and channel to a CV download link so the server can confirm the real download. */
export function decorateCvHref(a: HTMLAnchorElement) {
  const ctx = getSessionContext()
  if (!ctx) return
  try {
    const u = new URL(a.href, location.href)
    u.searchParams.set('s', ctx.sid); u.searchParams.set('p', cleanPath(location.pathname) || '/'); u.searchParams.set('c', ctx.channel)
    a.href = u.toString()
  } catch { /* leave the link as it was */ }
}

export type ClickInfo = { name: EventName; props: Record<string, string | number | boolean>; cv?: boolean } | null
const firstSeg = (p: string, n: number) => p.split('/').filter(Boolean).slice(0, n).join('/')

/** Maps a clicked anchor to an event. Explicit data-track attributes win; otherwise the URL decides. */
export function classifyClick(a: HTMLAnchorElement, here: string = typeof location !== 'undefined' ? location.href : 'https://ahmed4k4.vercel.app/en'): ClickInfo {
  const tagged = a.dataset?.track
  let url: URL
  try { url = new URL(a.getAttribute('href') || '', here) } catch { return null }
  const sameSite = url.origin === new URL(here).origin
  if (tagged && (EVENT_NAMES as readonly string[]).includes(tagged)) {
    const props: Record<string, string | number | boolean> = {}
    if (a.dataset.project) props.project = a.dataset.project
    if (a.dataset.kind) props.kind = a.dataset.kind
    if (!sameSite) props.host = url.hostname
    return { name: tagged as EventName, props }
  }
  if (sameSite) {
    const file = decodeURIComponent(url.pathname.split('/').pop() || '')
    if (/^\/api\/cv\//.test(url.pathname) || /^\/cv\/[^/]+\.(pdf|docx)$/i.test(url.pathname)) {
      const d = describeCvFile(file)
      return { name: 'cv_download_click', props: { file, variant: d.variant, format: d.format }, cv: true }
    }
    if (a.hreflang && a.hasAttribute('hreflang')) return { name: 'language_switch', props: { from: firstSeg(new URL(here).pathname, 1), to: a.hreflang } }
    if (a.closest('.site-nav, .mobile-nav')) return { name: 'nav_click', props: { to: url.pathname + url.hash } }
    const work = /^\/(en|ar)\/work\/([^/]+)$/.exec(url.pathname)
    if (work) return { name: 'project_click', props: { project: work[2], kind: 'case' } }
    if (a.classList.contains('btn')) return { name: 'cta_click', props: { to: url.pathname + url.hash } }
    return null
  }
  const host = url.hostname.replace(/^www\./, '')
  if (url.protocol === 'mailto:') return { name: 'email_click', props: {} }
  if (url.protocol === 'tel:') return { name: 'contact_click', props: { kind: 'phone' } }
  if (host === 'wa.me' || host.endsWith('whatsapp.com')) return { name: 'contact_click', props: { kind: 'whatsapp' } }
  if (/(^|\.)linkedin\.com$/.test(host)) return { name: 'linkedin_click', props: { target: `linkedin.com/${firstSeg(url.pathname, 2)}` } }
  if (/(^|\.)github\.com$/.test(host)) return { name: 'github_click', props: { target: `github.com/${firstSeg(url.pathname, 2)}` } }
  if (/(^|\.)(facebook\.com|fb\.com|instagram\.com|x\.com|twitter\.com|tiktok\.com|youtube\.com|t\.me)$/.test(host)) return { name: 'social_click', props: { host } }
  if (url.protocol === 'http:' || url.protocol === 'https:') return { name: 'outbound_click', props: { host } }
  return null
}
