import { Facebook, Github, Globe, Instagram, Linkedin } from 'lucide-react'
import type { Lang } from '../src/core/src'

type L = { label: string; url: string }
const ok = (url: string) => /^https?:\/\//i.test(url.trim())

export function SocialIcon({ url, size = 16 }: { url: string; size?: number }) {
  const u = url.toLowerCase()
  const props = { size, strokeWidth: 1.75, 'aria-hidden': true } as const
  if (u.includes('linkedin.com')) return <Linkedin {...props} />
  if (u.includes('facebook.com') || u.includes('fb.com')) return <Facebook {...props} />
  if (u.includes('github.com')) return <Github {...props} />
  if (u.includes('instagram.com')) return <Instagram {...props} />
  return <Globe {...props} />
}

/** GitHub, LinkedIn and Facebook (when a URL is set in the admin Studio → Links & Social). */
export const socialLinks = (links: L[]) => links.filter((l) => ok(l.url) && /github\.com|linkedin\.com|facebook\.com|fb\.com/i.test(l.url))

export function SocialRow({ links, lang }: { links: L[]; lang: Lang }) {
  const items = socialLinks(links)
  if (!items.length) return null
  return (
    <ul className="social-row" aria-label={lang === 'ar' ? 'حساباتي' : 'Find me online'}>
      {items.map((l) => (
        <li key={l.url}>
          <a className="social-btn" href={l.url} target="_blank" rel="me noopener noreferrer" aria-label={l.label}><SocialIcon url={l.url} size={18} /><span>{l.label}</span></a>
        </li>
      ))}
    </ul>
  )
}
