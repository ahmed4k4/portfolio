/**
 * Privacy-first analytics: shared, dependency-free logic (event taxonomy, validation, channel and device classification).
 * Used by the collect API route, the server-side recorders and the unit tests. No cookies, no IP storage, no fingerprinting.
 */

export const EVENT_NAMES = [
  'page_view', 'session_start', 'project_view', 'project_click', 'nav_click', 'cta_click', 'language_switch',
  'contact_click', 'email_click', 'linkedin_click', 'github_click', 'social_click', 'outbound_click',
  'cv_download_click', 'cv_download_success', 'cv_download_failed',
  'scroll_depth', 'engagement', 'section_view',
  'contact_form_submit', 'contact_form_success', 'contact_form_error',
  'js_error', 'api_failure',
] as const
export type EventName = (typeof EVENT_NAMES)[number]

export const EVENT_CATEGORY: Record<EventName, string> = {
  page_view: 'navigation', session_start: 'navigation', project_view: 'content', project_click: 'interaction', nav_click: 'interaction', cta_click: 'interaction',
  language_switch: 'interaction', contact_click: 'conversion', email_click: 'conversion', linkedin_click: 'outbound', github_click: 'outbound', social_click: 'outbound',
  outbound_click: 'outbound', cv_download_click: 'conversion', cv_download_success: 'conversion', cv_download_failed: 'error', scroll_depth: 'engagement',
  engagement: 'engagement', section_view: 'engagement', contact_form_submit: 'conversion', contact_form_success: 'conversion', contact_form_error: 'error',
  js_error: 'error', api_failure: 'error',
}

export const CHANNELS = ['direct', 'google_organic', 'other_search', 'linkedin', 'github', 'social', 'referral', 'campaign', 'ai_assistant'] as const
export type Channel = (typeof CHANNELS)[number]

export type CleanEvent = {
  event_id: string
  event_name: EventName
  event_category: string
  path: string
  locale: 'en' | 'ar' | null
  session_id: string | null
  visitor_id: string | null
  is_new_visitor: boolean
  channel: Channel
  referrer_host: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  engagement_ms: number | null
  scroll_pct: number | null
  props: Record<string, string | number | boolean>
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const ID = /^[a-f0-9]{16,48}$/
const HOST = /^[a-z0-9]([a-z0-9.-]{0,98}[a-z0-9])?$/
const UTM = /^[\p{L}\p{N} _.:+\-/]{1,80}$/u
const PROP_KEY = /^[a-z][a-z0-9_]{0,23}$/

/** Keys a client may attach to an event. Anything else is dropped, so form values can never travel through here. */
export const ALLOWED_PROPS = new Set(['target', 'host', 'project', 'file', 'format', 'variant', 'to', 'section', 'kind', 'message', 'status', 'endpoint', 'from', 'depth', 'label', 'source_page'])

export const cleanPath = (value: unknown): string | null => {
  if (typeof value !== 'string') return null
  const base = value.split('#')[0].split('?')[0].trim()
  if (!base.startsWith('/') || base.length > 200 || /[\u0000-\u001f<>"'\\]/.test(base)) return null
  return base.length > 1 ? base.replace(/\/+$/, '') : base
}

export const localeOf = (path: string): 'en' | 'ar' | null => (/^\/en(\/|$)/.test(path) ? 'en' : /^\/ar(\/|$)/.test(path) ? 'ar' : null)

const text = (value: unknown, max: number): string | null => {
  if (typeof value !== 'string') return null
  const out = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
  return out || null
}

/** Strip URLs/query strings and anything that looks like a token from free text such as error messages. */
export const scrub = (value: string, max = 120): string =>
  value.replace(/https?:\/\/[^\s)]+/gi, (u) => { try { return new URL(u).origin } catch { return '[url]' } })
    .replace(/[?&][^\s=]+=[^\s&]+/g, '')
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, '[token]')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
    .slice(0, max)

export function cleanProps(input: unknown): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out
  let n = 0
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (n >= 8) break
    if (!PROP_KEY.test(k) || !ALLOWED_PROPS.has(k)) continue
    if (typeof v === 'string') { const s = text(k === 'message' ? scrub(v) : v, 120); if (s) { out[k] = s; n++ } }
    else if (typeof v === 'number' && Number.isFinite(v)) { out[k] = Math.round(v * 100) / 100; n++ }
    else if (typeof v === 'boolean') { out[k] = v; n++ }
  }
  return out
}

/** Validates one client event. Returns null when it must be rejected. Never trusts the client. */
export function validateEvent(raw: unknown): CleanEvent | null {
  if (!raw || typeof raw !== 'object') return null
  const e = raw as Record<string, unknown>
  if (typeof e.event_id !== 'string' || !UUID.test(e.event_id)) return null
  if (typeof e.name !== 'string' || !(EVENT_NAMES as readonly string[]).includes(e.name)) return null
  const name = e.name as EventName
  const path = cleanPath(e.path)
  if (!path) return null
  const sid = typeof e.sid === 'string' && ID.test(e.sid) ? e.sid : null
  const vid = typeof e.vid === 'string' && ID.test(e.vid) ? e.vid : null
  if (!sid) return null
  const channel = (CHANNELS as readonly string[]).includes(e.channel as string) ? (e.channel as Channel) : 'direct'
  const ref = typeof e.ref === 'string' && HOST.test(e.ref.toLowerCase()) ? e.ref.toLowerCase() : null
  const utm = (v: unknown) => (typeof v === 'string' && UTM.test(v.trim()) ? v.trim().toLowerCase() : null)
  const ms = typeof e.ms === 'number' && Number.isFinite(e.ms) ? Math.max(0, Math.min(30 * 60_000, Math.round(e.ms))) : null
  const sp = typeof e.scroll === 'number' && Number.isFinite(e.scroll) ? Math.max(0, Math.min(100, Math.round(e.scroll))) : null
  return {
    event_id: e.event_id.toLowerCase(), event_name: name, event_category: EVENT_CATEGORY[name], path, locale: localeOf(path),
    session_id: sid, visitor_id: vid, is_new_visitor: e.nv === true, channel, referrer_host: ref,
    utm_source: utm(e.utm_source), utm_medium: utm(e.utm_medium), utm_campaign: utm(e.utm_campaign),
    engagement_ms: name === 'engagement' ? ms : null, scroll_pct: name === 'scroll_depth' ? sp : null, props: cleanProps(e.props),
  }
}

/** Traffic-source classification from a referrer host and UTM data (first touch of the session, decided in the browser). */
export function classifyChannel(refHost: string | null, utmSource: string | null, utmMedium: string | null, ownHost: string): Channel {
  const host = (refHost || '').toLowerCase().replace(/^www\./, '')
  const src = (utmSource || '').toLowerCase()
  const med = (utmMedium || '').toLowerCase()
  if (src || med) {
    if (/organic|seo/.test(med) && /google/.test(src)) return 'google_organic'
    if (/linkedin/.test(src)) return 'linkedin'
    if (/github/.test(src)) return 'github'
    if (/chatgpt|openai|perplexity|claude|gemini|copilot|you\.com/.test(src)) return 'ai_assistant'
    return 'campaign'
  }
  if (!host || host === ownHost.toLowerCase().replace(/^www\./, '')) return 'direct'
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google_organic'
  if (/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|yandex\.[a-z]+|ecosia\.org|brave\.com|baidu\.com)$/.test(host)) return 'other_search'
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host)) return 'linkedin'
  if (/(^|\.)github\.(com|io)$/.test(host)) return 'github'
  if (/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(host)) return 'ai_assistant'
  if (/(^|\.)(facebook\.com|fb\.com|instagram\.com|t\.co|twitter\.com|x\.com|reddit\.com|youtube\.com|youtu\.be|tiktok\.com|whatsapp\.com|wa\.me|t\.me|telegram\.org)$/.test(host)) return 'social'
  return 'referral'
}

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|pingdom|uptime|monitor|preview|facebookexternalhit|embedly|curl\/|wget\/|python-requests|python-urllib|aiohttp|node-fetch|undici|axios|go-http-client|okhttp|java\/|libwww|scrapy|httpclient|vercel-|phantomjs|puppeteer|playwright|chrome-lighthouse|gtmetrix|semrush|ahrefs|mj12|dotbot|petalbot|bytespider|gptbot|claudebot|ccbot|perplexity/i
export const isBot = (ua: string | null | undefined): boolean => !ua || ua.length < 12 || BOT.test(ua)

export type Device = { device: 'desktop' | 'mobile' | 'tablet'; os: string; browser: string }
/** Coarse device class only. The UA string itself is never stored. */
export function parseDevice(ua: string): Device {
  const u = ua || ''
  const tablet = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(u)
  const mobile = !tablet && /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(u)
  const os = /Windows/i.test(u) ? 'Windows' : /Android/i.test(u) ? 'Android' : /iPhone|iPad|iPod/i.test(u) ? 'iOS' : /Mac OS X|Macintosh/i.test(u) ? 'macOS' : /CrOS/i.test(u) ? 'ChromeOS' : /Linux/i.test(u) ? 'Linux' : 'Other'
  const browser = /Edg\//i.test(u) ? 'Edge' : /OPR\/|Opera/i.test(u) ? 'Opera' : /SamsungBrowser/i.test(u) ? 'Samsung Internet' : /Firefox|FxiOS/i.test(u) ? 'Firefox' : /Chrome|CriOS/i.test(u) ? 'Chrome' : /Safari/i.test(u) ? 'Safari' : 'Other'
  return { device: tablet ? 'tablet' : mobile ? 'mobile' : 'desktop', os, browser }
}

export const cleanCountry = (v: string | null | undefined): string | null => (v && /^[A-Za-z]{2}$/.test(v) ? v.toUpperCase() : null)
export const cleanRegion = (v: string | null | undefined): string | null => (v && /^[A-Za-z0-9-]{1,6}$/.test(v) ? v.toUpperCase() : null)

/** The CV files the site serves, split into variant + format for reporting. */
export function describeCvFile(name: string): { variant: 'comprehensive' | 'web' | 'embedded' | 'other'; format: 'pdf' | 'docx' | 'other' } {
  const n = name.toLowerCase()
  return {
    variant: n.includes('web-developer') ? 'web' : n.includes('embedded') ? 'embedded' : n.includes('fekry-abdelkader') ? 'comprehensive' : 'other',
    format: n.endsWith('.pdf') ? 'pdf' : n.endsWith('.docx') ? 'docx' : 'other',
  }
}

/** Origin check for the collect endpoint: same site, localhost or Vercel preview of this project. */
export function originAllowed(origin: string | null, siteUrl: string): boolean {
  if (!origin) return true // sendBeacon from same-origin pages may omit it; the rest of the validation still applies
  try {
    const o = new URL(origin), s = new URL(siteUrl)
    return o.host === s.host || o.hostname === 'localhost' || o.hostname === '127.0.0.1' || (o.hostname.endsWith('.vercel.app') && o.hostname.startsWith(s.hostname.split('.')[0]))
  } catch { return false }
}
