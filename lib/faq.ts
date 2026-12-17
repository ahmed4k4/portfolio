import type { Content, Lang } from '../src/core/src'
import { tr } from '../src/core/src'

export type Faq = { q: string; a: string }

/**
 * Direct, factual answers for answer engines (Google AI Overviews, ChatGPT, Perplexity ...).
 * Every sentence is assembled from the site's own published content; nothing is invented, so the visible text and the FAQPage JSON-LD always agree.
 */
export function buildFaq(c: Content, lang: Lang): Faq[] {
  const name = tr(c.identity.name, lang), nick = tr(c.identity.nickname, lang)
  const published = c.projects.filter((p) => p.status === 'published')
  const cats = c.categories.map((k) => tr(k.name, lang)).filter(Boolean)
  const titles = published.slice(0, 4).map((p) => tr(p.title, lang)).join(lang === 'ar' ? '، ' : ', ')
  const edu = c.education[0]
  const linkedin = c.links.find((l) => /linkedin\.com/i.test(l.url) && l.group === 'personal')?.url
  const github = c.links.find((l) => /github\.com/i.test(l.url) && l.group === 'personal')?.url
  const ar = lang === 'ar'
  const out: Faq[] = [
    { q: ar ? `من هو ${name} (${nick})؟` : `Who is ${name} (${nick})?`, a: `${tr(c.identity.role, lang)}. ${tr(c.identity.tagline, lang)}` },
  ]
  if (cats.length) out.push({ q: ar ? `ما مجالات تخصص ${nick}؟` : `What does ${nick} specialize in?`, a: ar ? `يعمل في: ${cats.join('، ')}.` : `Work areas: ${cats.join(', ')}.` })
  if (published.length) out.push({ q: ar ? 'ما المشاريع التي نفّذها؟' : 'Which projects has he built?', a: ar ? `يعرض الموقع ${published.length} دراسة حالة منشورة، منها: ${titles}.` : `This portfolio presents ${published.length} published case studies, including ${titles}.` })
  if (edu) out.push({ q: ar ? 'ما خلفيته الدراسية؟' : 'What is his educational background?', a: `${tr(edu.title, lang)} — ${tr(edu.period, lang)}.` })
  out.push({ q: ar ? 'أين يمكن تحميل السيرة الذاتية؟' : 'Where can I download his CV?', a: ar ? 'تتوفر ثلاث نسخ (شاملة، مطور ويب، أنظمة مدمجة) بصيغتي PDF وWord في صفحة السيرة الذاتية.' : 'Three versions (comprehensive, web developer, embedded systems) are available as PDF and Word files on the CV page.' })
  const contact = [c.identity.email && (ar ? `البريد: ${c.identity.email}` : `email ${c.identity.email}`), linkedin && 'LinkedIn', github && 'GitHub'].filter(Boolean).join(ar ? '، ' : ', ')
  out.push({ q: ar ? 'كيف يمكن التواصل معه؟' : 'How can I contact him?', a: ar ? `عبر ${contact}، أو من نموذج التواصل في آخر الصفحة الرئيسية.` : `Via ${contact}, or with the contact form at the end of the home page.` })
  return out
}
