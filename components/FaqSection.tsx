import type { Content, Lang } from '../src/core/src'
import { buildFaq } from '../lib/faq'

/** Visible Q&A (the same text is emitted as FAQPage JSON-LD by lib/seo). */
export default function FaqSection({ lang, data }: { lang: Lang; data: Content }) {
  const items = buildFaq(data, lang)
  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <div className="section-head rv"><h2 id="faq-title">{lang === 'ar' ? 'أسئلة شائعة' : 'Frequently asked questions'}</h2></div>
      <dl className="faq rv">{items.map((f) => <div key={f.q} className="faq-item"><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
    </section>
  )
}
