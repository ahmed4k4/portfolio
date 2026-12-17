import { NextResponse } from 'next/server'
import { after } from 'next/server'
import { cleanPath } from '../../../lib/analytics-core'
import { recordServerEvent } from '../../../lib/analytics-server'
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

const emailHtml = (o: { name: string; email: string; subject: string; message: string; when: string; page: string }) => `<!doctype html><html><body style="margin:0;padding:24px;background:#f3f4f6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111827">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb">
<tr><td style="background:#0b1220;padding:22px 28px"><div style="font-size:12px;letter-spacing:.12em;color:#67e8f9;text-transform:uppercase">New message</div><div style="font-size:20px;font-weight:700;color:#ffffff;margin-top:4px">${esc(o.subject)}</div></td></tr>
<tr><td style="padding:24px 28px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px">
<tr><td style="padding:8px 0;color:#6b7280;width:90px">From</td><td style="padding:8px 0;font-weight:600">${esc(o.name)}</td></tr>
<tr><td style="padding:8px 0;color:#6b7280;border-top:1px solid #f1f5f9">Email</td><td style="padding:8px 0;border-top:1px solid #f1f5f9"><a href="mailto:${esc(o.email)}" style="color:#0369a1;text-decoration:none">${esc(o.email)}</a></td></tr>
<tr><td style="padding:8px 0;color:#6b7280;border-top:1px solid #f1f5f9">Sent</td><td style="padding:8px 0;border-top:1px solid #f1f5f9">${esc(o.when)}</td></tr>
</table></td></tr>
<tr><td style="padding:8px 28px 24px"><div style="font-size:12px;letter-spacing:.08em;color:#6b7280;text-transform:uppercase;margin:12px 0 8px">Message</div>
<div style="font-size:16px;line-height:1.65;white-space:pre-wrap;background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;padding:16px" dir="auto">${esc(o.message)}</div></td></tr>
<tr><td style="padding:0 28px 28px"><a href="mailto:${esc(o.email)}?subject=${encodeURIComponent('Re: ' + o.subject)}" style="display:inline-block;background:#0891b2;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px">Reply to ${esc(o.name)}</a></td></tr>
<tr><td style="padding:14px 28px;background:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af">Sent from your portfolio contact form · ${esc(o.page)}</td></tr>
</table></td></tr></table></body></html>`

export async function POST(req: Request) {
  let body: Record<string, unknown>
  // Analytics only: the outcome is recorded on the server (never the message text). sid/page come from the browser and are validated.
  const track = (name: 'contact_form_success' | 'contact_form_error', status?: number) => after(() => recordServerEvent(req, { name, sid: typeof body?.sid === 'string' ? body.sid : null, path: cleanPath(typeof body?.page === 'string' ? body.page : '') || '/', props: status ? { status } : {} }))
  const fail = (error: string, status = 400) => { if (status >= 500) track('contact_form_error', status); return NextResponse.json({ ok: false, error }, { status }) }
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, error: 'invalid', field: 'body' }, { status: 400 }) }
  if (clean(body.website, 200)) return NextResponse.json({ ok: true }) // honeypot: pretend success
  const name = clean(body.name, 120), email = clean(body.email, 200), subject = clean(body.subject, 160), message = clean(body.message, 5000)
  if (name.length < 2) return NextResponse.json({ ok: false, error: 'invalid', field: 'name' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, error: 'invalid', field: 'email' }, { status: 400 })
  if (message.length < 5) return NextResponse.json({ ok: false, error: 'invalid', field: 'message' }, { status: 400 })
  const ip = (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim()
  if (limited(ip)) return fail('rate_limited', 429)

  const to = process.env.CONTACT_TO_EMAIL || (site as unknown as { identity?: { email?: string } }).identity?.email || ''
  if (!to) return fail('not_configured', 500)
  const when = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'full', timeStyle: 'short' }) + ' (Cairo)'
  const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'ahmed4k4.vercel.app'
  const title = subject || `New message from ${name}`
  try {
    const key = process.env.RESEND_API_KEY
    const res = key
      ? await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>', to: [to], reply_to: email, subject: `[Portfolio] ${title}`,
            html: emailHtml({ name, email, subject: title, message, when, page: SITE_URL }),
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
    track('contact_form_success')
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.warn('[contact]', (e as Error).message)
    return fail('send_failed', 502)
  }
}
