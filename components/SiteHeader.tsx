'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Cpu, FileText, FolderKanban, Globe2, Home, Layers3, Mail, Menu, Moon, Sparkles, Sun, X, type LucideIcon } from 'lucide-react'
import { SocialIcon } from './SocialLinks'
import type { Lang } from '../src/core/src'
import { ui } from '../lib/ui'

export type NavView = 'overview' | 'web' | 'embedded' | 'ai' | 'projects' | 'cv'
type Theme = 'dark' | 'light'

export default function SiteHeader({ lang, nickname, name, photo, active = 'overview', otherPath = '', social = [] }: {
  lang: Lang; nickname: string; name: string; photo?: string; active?: NavView; otherPath?: string; social?: { label: string; url: string }[]
}) {
  const t = ui(lang)
  const ar = lang === 'ar'
  const [theme, setTheme] = useState<Theme>('dark')
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    const current = document.documentElement.dataset.theme
    if (current === 'light' || current === 'dark') setTheme(current)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    const onResize = () => { if (window.innerWidth > 900) setOpen(false) }
    document.documentElement.classList.add('nav-locked')
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      document.documentElement.classList.remove('nav-locked')
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  const switchTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* storage can be unavailable */ }
  }

  const items: { id: NavView; href: string; label: string; icon: LucideIcon }[] = [
    { id: 'overview', href: `/${lang}`, label: t.nav.overview, icon: Home },
    { id: 'web', href: `/${lang}/web`, label: t.nav.web, icon: Layers3 },
    { id: 'embedded', href: `/${lang}/embedded`, label: t.nav.embedded, icon: Cpu },
    { id: 'ai', href: `/${lang}/ai`, label: t.nav.ai, icon: Sparkles },
    { id: 'projects', href: `/${lang}/projects`, label: t.nav.projects, icon: FolderKanban },
    { id: 'cv', href: `/${lang}/cv`, label: t.nav.cv, icon: FileText },
  ]
  const other = ar ? 'en' : 'ar'

  return (
    <header className={`site-header${open ? ' is-open' : ''}`}>
      <div className="site-bar">
        <Link className="brand" href={`/${lang}`} aria-label={name} onClick={close}>
          {photo ? <img src={photo} alt="" width={40} height={40} /> : <img className="brand-logo" src="/logo-4k4.svg" alt="" width={40} height={40} />}
          <span><b>{nickname || name}</b><small>{t.brandTag}</small></span>
        </Link>

        <nav className="site-nav" aria-label={t.primaryNav}>
          {items.map((item) => <Link key={item.id} href={item.href} aria-current={active === item.id ? 'page' : undefined}>{item.label}</Link>)}
          <Link href={`/${lang}#contact`}>{t.nav.contact}</Link>
        </nav>

        <div className="site-tools">
          <Link className="tool" href={`/${other}${otherPath}`} hrefLang={other} lang={other} aria-label={t.switchLang}><Globe2 size={16} aria-hidden="true" /><span>{t.langShort}</span></Link>
          <button className="tool" type="button" onClick={switchTheme} aria-label={theme === 'dark' ? t.toLight : t.toDark}>{theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}</button>
          {social.map((l) => <a key={l.url} className="tool tool-gh" href={l.url} target="_blank" rel="me noopener noreferrer" aria-label={l.label}><SocialIcon url={l.url} /></a>)}
          <button ref={toggle} className="tool tool-menu" type="button" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t.closeMenu : t.openMenu} onClick={() => setOpen((v) => !v)}>{open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}</button>
        </div>
      </div>

      <div className="mobile-backdrop" onClick={close} aria-hidden="true" />
      <nav className="mobile-nav" id="mobile-nav" aria-label={t.primaryNav} hidden={!open}>
        <ul>
          {items.map((item) => { const Icon = item.icon; return <li key={item.id}><Link href={item.href} aria-current={active === item.id ? 'page' : undefined} onClick={close}><Icon size={18} aria-hidden="true" />{item.label}</Link></li> })}
          <li><Link href={`/${lang}#contact`} onClick={close}><Mail size={18} aria-hidden="true" />{t.nav.contact}</Link></li>
          {social.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="me noopener noreferrer" onClick={close}><SocialIcon url={l.url} size={18} />{l.label}</a></li>)}
        </ul>
      </nav>
    </header>
  )
}
