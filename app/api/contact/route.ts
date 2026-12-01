import { NextResponse } from 'next/server'
import site from '../../../src/core/content/site.json'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Contact form -> the owner's Gmail, directly.
 *  1. RESEND_API_KEY set  -> sent through Resend's HTTP API (recommended, reliable, no extra package).
 *  2. otherwise           -> FormSubmit.co relay (no key; the first message asks you to confirm the address once).
 * Recipient: CONTACT_TO_EMAIL, else the e-mail in site.json.
 */
const hits = new Map<string, number[]>()
const limited = (ip: string) => {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000)
  list.push(now); hits.set(ip, list)
  if (hits.size > 500) hits.clear()
  return list.length > 4
}
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '')
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))

export async function POST(req: Request) {
  const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status })
  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, error: 'invalid', field: 'body' }, { status: 400 }) }
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }) // honeypot: pretend success
  const name = clean(body.name, 120), email = clean(body.email, 200), subject = clean(body.subject, 160), message = clean(body.message, 5000)
  if (name.length < 2) return NextResponse.json({ ok: false, error: 'invalid', field: 'name' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, error: 'invalid', field: 'email' }, { status: 400 })
  if (message.length < 5) return NextResponse.json({ ok: false, error: 'invalid', field: 'message' }, { status: 400 })
  const ip = (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim()
  if (limited(ip)) return fail('rate_limited', 429)

  const to = process.env.CONTACT_TO_EMAIL || (site as { identity?: { email?: string } }).identity?.email || ''
  if (!to) return fail('not_configured', 500)
  const title = subject || `New message from ${name}`
  try {
    const key = process.env.RESEND_API_KEY
    const res = key
      ? await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>', to: [to], reply_to: email, subject: `[Portfolio] ${title}`,
            html: `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
            text: `${name} <${email}>\n\n${message}`,
          }),
          signal: AbortSignal.timeout(12000),
        })
      : await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, message, _subject: `[Portfolio] ${title}`, _replyto: email, _template: 'table', _captcha: 'false' }),
          signal: AbortSignal.timeout(12000),
        })
    if (!res.ok) { console.warn('[contact] provider status', res.status); return fail('send_failed', 502) }
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.warn('[contact]', (e as Error).message)
    return fail('send_failed', 502)
  }
}
