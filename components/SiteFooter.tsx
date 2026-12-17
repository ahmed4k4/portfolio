import Link from 'next/link'
import { ArrowUp, Facebook, Github, Globe, Instagram, Linkedin, Mail, MessageCircle, Phone } from 'lucide-react'
import type { Content, Lang } from '../src/core/src'
import { tr } from '../src/core/src'
import { ui } from '../lib/ui'

function LinkIcon({ url }: { url: string }) {
  const u = url.toLowerCase()
  const props = { size: 16, strokeWidth: 1.75, 'aria-hidden': true } as const
  if (u.includes('github.com')) return <Github {...props} />
  if (u.includes('linkedin.com')) return <Linkedin {...props} />
  if (u.includes('instagram.com')) return <Instagram {...props} />
  if (u.includes('facebook.com') || u.includes('fb.com')) return <Facebook {...props} />
  if (u.includes('tiktok.com') || u.includes('wa.me') || u.includes('whatsapp')) return <MessageCircle {...props} />
  if (u.startsWith('mailto:')) return <Mail {...props} />
  if (u.startsWith('tel:')) return <Phone {...props} />
  return <Globe {...props} />
}

export default function SiteFooter({ lang, data }: { lang: Lang; data: Content }) {
  const t = ui(lang)
  const groups = [
    { id: 'personal' as const, title: tr(data.identity.name, lang), sub: tr(data.identity.role, lang) },
    { id: 'archai' as const, title: t.footer.company, sub: t.footer.companyRole },
  ]
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        {groups.map((g) => (
          <div key={g.id}>
            <h2>{g.title}</h2><p>{g.sub}</p>
            <ul>{data.links.filter((l) => l.group === g.id && l.url.trim() && l.url.trim() !== '#').map((l) => {
              const internal = l.label === 'Portfolio'
              const href = internal ? `/${lang}` : l.url
              return <li key={g.id + l.label + l.url}>{internal ? <Link href={href}><LinkIcon url={href} />{l.label}</Link> : <a href={href} target={/^(mailto|tel):/.test(href) ? undefined : '_blank'} rel="me noopener noreferrer"><LinkIcon url={href} />{l.label}</a>}</li>
            })}</ul>
          </div>
        ))}
      </div>
      <div className="footer-bar">
        <span>© {new Date().getFullYear()} {tr(data.identity.name, lang)} · {t.footer.rights} · {t.footer.location}</span>
        <Link href={`/${lang}/privacy`}>{lang === 'ar' ? 'الخصوصية والكوكيز' : 'Privacy & cookies'}</Link>
        <a href="#top"><ArrowUp size={14} aria-hidden="true" />{t.topOfPage}</a>
      </div>
    </footer>
  )
}
