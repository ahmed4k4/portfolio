import { CHANNELS, EVENT_CATEGORY, cleanCountry, cleanPath, cleanProps, cleanRegion, isBot, localeOf, parseDevice, type Channel, type CleanEvent, type EventName } from './analytics-core'

/** Server-side helpers for the privacy-first analytics (Supabase RPC via the public publishable key; no service-role key is ever used). */
const SB_URL = () => process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const SB_KEY = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''
export const analyticsConfigured = () => Boolean(SB_URL() && SB_KEY())

async function rpc<T>(fn: string, body: unknown, revalidate?: number): Promise<{ ok: boolean; data: T | null; status: number }> {
  try {
    const res = await fetch(`${SB_URL()}/rest/v1/rpc/${fn}`, {
      method: 'POST', headers: { apikey: SB_KEY(), Authorization: `Bearer ${SB_KEY()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(6000), ...(revalidate ? { next: { revalidate } } : { cache: 'no-store' as const }),
    })
    const data = res.ok && res.status !== 204 ? ((await res.json().catch(() => null)) as T | null) : null
    return { ok: res.ok, data, status: res.status }
  } catch { return { ok: false, data: null, status: 0 } }
}

export async function analyticsSettings(): Promise<{ enabled: boolean; respect_dnt: boolean }> {
  if (!analyticsConfigured()) return { enabled: false, respect_dnt: true }
  const r = await rpc<{ enabled: boolean; respect_dnt: boolean }>('analytics_public_settings', {}, 60)
  return r.data ?? { enabled: true, respect_dnt: true }
}

export type DbRow = CleanEvent & { device_category: string | null; browser: string | null; os: string | null; country: string | null; region: string | null }
export const insertEvents = async (rows: DbRow[]) => (await rpc<number>('analytics_track', { p: rows })).ok
export const forgetVisitor = async (vid: string) => (await rpc<number>('analytics_forget', { p_visitor: vid })).data ?? 0

/** Best-effort per-IP limiter held in memory only (never persisted). The database also caps events per session. */
const hits = new Map<string, number[]>()
export function rateLimited(key: string, max = 90, windowMs = 60_000): boolean {
  const now = Date.now(), list = (hits.get(key) || []).filter((t) => now - t < windowMs)
  list.push(now); hits.set(key, list)
  if (hits.size > 2000) { for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k) }
  return list.length > max
}
export const clientKey = (h: Headers) => (h.get('x-real-ip') || (h.get('x-forwarded-for') || 'local').split(',')[0]).trim().slice(0, 64)

export const doNotTrack = (h: Headers) => h.get('dnt') === '1' || h.get('sec-gpc') === '1'

export function enrich(h: Headers) {
  const d = parseDevice(h.get('user-agent') || '')
  return { device_category: d.device, browser: d.browser, os: d.os, country: cleanCountry(h.get('x-vercel-ip-country')), region: cleanRegion(h.get('x-vercel-ip-country-region')) }
}

const ID = /^[a-f0-9]{16,48}$/
/** Events produced by the server itself (confirmed CV downloads, contact results). Needs only the browser-supplied session id and source page. */
export async function recordServerEvent(req: Request, e: { name: EventName; path?: string | null; sid?: string | null; channel?: string | null; props?: Record<string, unknown> }): Promise<void> {
  if (!analyticsConfigured()) return
  const h = req.headers
  if (isBot(h.get('user-agent'))) return
  const settings = await analyticsSettings()
  if (!settings.enabled || (settings.respect_dnt && doNotTrack(h))) return
  const path = cleanPath(e.path ?? '') || '/'
  const channel: Channel = (CHANNELS as readonly string[]).includes(e.channel || '') ? (e.channel as Channel) : 'direct'
  const row: DbRow = {
    event_id: crypto.randomUUID(), event_name: e.name, event_category: EVENT_CATEGORY[e.name], path, locale: localeOf(path),
    session_id: e.sid && ID.test(e.sid) ? e.sid : null, visitor_id: null, is_new_visitor: false, channel, referrer_host: null,
    utm_source: null, utm_medium: null, utm_campaign: null, engagement_ms: null, scroll_pct: null, props: cleanProps(e.props), ...enrich(h),
  }
  await insertEvents([row])
}
