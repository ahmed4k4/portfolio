'use client'
import { useState, type FormEvent } from 'react'
import { Send, CheckCircle2, AlertCircle } from 'lucide-react'
import { getSessionContext, track } from '../lib/analytics-client'

const T = {
  en: { name: 'Your name', email: 'Your email', subject: 'Subject (optional)', message: 'Tell me about your project…', send: 'Send message', sending: 'Sending…', ok: 'Message sent — I will reply to your email soon.', invalid: 'Please check your details.', errName: 'Please enter your name.', emailBad: 'Please enter a valid email address.', msgShort: 'Please write a slightly longer message.', limit: 'Too many attempts. Please try again in a few minutes.', fail: 'Could not send right now. Please email me directly instead.' },
  ar: { name: 'اسمك', email: 'بريدك الإلكتروني', subject: 'الموضوع (اختياري)', message: 'احكيلي عن مشروعك…', send: 'إرسال الرسالة', sending: 'جارٍ الإرسال…', ok: 'تم إرسال رسالتك — هرد عليك على بريدك قريبًا.', invalid: 'راجع بياناتك من فضلك.', errName: 'من فضلك اكتب اسمك.', emailBad: 'من فضلك اكتب بريدًا إلكترونيًا صحيحًا.', msgShort: 'من فضلك اكتب رسالة أطول قليلًا.', limit: 'محاولات كثيرة. حاول مرة أخرى بعد دقائق.', fail: 'تعذر الإرسال الآن. من فضلك راسلني على البريد مباشرة.' },
}

/** Posts to /api/contact, which forwards the message straight to the owner's Gmail. */
export default function ContactForm({ lang }: { lang: 'en' | 'ar' }) {
  const t = T[lang]
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'invalid' | 'limit' | 'fail'>('idle')
  const [field, setField] = useState('')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    setState('sending')
    track('contact_form_submit') // outcome only; the text typed in the form is never read by analytics
    data.sid = getSessionContext()?.sid ?? ''; data.page = location.pathname
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (res.ok) { setState('ok'); form.reset(); return }
      if (res.status === 400) setField(((await res.json().catch(() => ({}))) as { field?: string }).field || '')
      if (res.status === 429 || res.status === 400) track('contact_form_error', { props: { status: res.status } })
      setState(res.status === 429 ? 'limit' : res.status === 400 ? 'invalid' : 'fail')
    } catch { setState('fail'); track('contact_form_error', { props: { status: 0 } }) }
  }
  const msg = state === 'ok' ? t.ok : state === 'invalid' ? (field === 'name' ? t.errName : field === 'email' ? t.emailBad : field === 'message' ? t.msgShort : t.invalid) : state === 'limit' ? t.limit : state === 'fail' ? t.fail : ''
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="cf-row">
        <label><span>{t.name}</span><input name="name" autoComplete="name" required maxLength={120} /></label>
        <label><span>{t.email}</span><input name="email" type="email" autoComplete="email" required maxLength={200} dir="ltr" /></label>
      </div>
      <label><span>{t.subject}</span><input name="subject" maxLength={160} /></label>
      <label><span>{t.message}</span><textarea name="message" rows={5} required maxLength={5000} /></label>
      <input className="cf-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn btn-primary" type="submit" disabled={state === 'sending'}><Send size={16} aria-hidden="true" />{state === 'sending' ? t.sending : t.send}</button>
      <p className={`cf-msg${state === 'ok' ? ' is-ok' : msg ? ' is-err' : ''}`} role="status" aria-live="polite">
        {msg && (state === 'ok' ? <CheckCircle2 size={16} aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />)}{msg}
      </p>
    </form>
  )
}
