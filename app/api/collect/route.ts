import { NextResponse } from 'next/server'
import { isBot, originAllowed, validateEvent } from '../../../lib/analytics-core'
import { analyticsConfigured, analyticsSettings, clientKey, doNotTrack, enrich, forgetVisitor, insertEvents, rateLimited, type DbRow } from '../../../lib/analytics-server'
import site from '../../../src/core/content/site.json'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const SITE = () => (process.env.NEXT_PUBLIC_SITE_URL || (site as { seo?: { siteUrl?: string } }).seo?.siteUrl || 'https://ahmed4k4.vercel.app')
const done = () => new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
const VID = /^[a-f0-9]{16,48}$/

/**
 * First-party, privacy-first event collector.
 *  - validates every field on the server (the browser payload is never trusted)
 *  - drops bots, Do-Not-Track / Global-Privacy-Control requests and foreign origins
 *  - stores only coarse device class + approximate country from the CDN header; no IP, no user agent, no cookies
 *  - answers 204 whether or not anything was stored, so the response leaks nothing
 */
export async function POST(req: Request) {
  if (!analyticsConfigured()) return done()
  if (!originAllowed(req.headers.get('origin'), SITE())) return new NextResponse(null, { status: 403 })
  if (rateLimited(clientKey(req.headers))) return new NextResponse(null, { status: 429, headers: { 'Retry-After': '60' } })

  const raw = await req.text().catch(() => '')
  if (!raw || raw.length > 20_000) return new NextResponse(null, { status: raw ? 413 : 400 })
  let body: { events?: unknown; forget?: unknown; vid?: unknown }
  try { body = JSON.parse(raw) } catch { return new NextResponse(null, { status: 400 }) }

  // Right to erasure: the visitor's own browser sends its random id and every stored event for it is deleted.
  if (body.forget === true) {
    if (typeof body.vid === 'string' && VID.test(body.vid)) await forgetVisitor(body.vid)
    return done()
  }

  const ua = req.headers.get('user-agent')
  if (isBot(ua)) return done()
  const settings = await analyticsSettings()
  if (!settings.enabled || (settings.respect_dnt && doNotTrack(req.headers))) return done()

  const list = Array.isArray(body.events) ? body.events.slice(0, 20) : []
  const geo = enrich(req.headers)
  const rows: DbRow[] = []
  for (const item of list) { const e = validateEvent(item); if (e) rows.push({ ...e, ...geo }) }
  if (rows.length) await insertEvents(rows)
  return done()
}

export async function GET() { return new NextResponse(null, { status: 405, headers: { Allow: 'POST' } }) }
