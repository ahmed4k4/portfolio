'use client'

import { useEffect, useRef, useState } from 'react'
import { Cpu, FileText, Github, Globe2, Layers3, Menu, Moon, Sparkles, Sun, X } from 'lucide-react'
import type { Lang } from '../src/core/src'

type View = 'overview' | 'web' | 'embedded' | 'ai' | 'projects' | 'cv'

export default function SiteHeader({
  lang,
  nickname,
  name,
  photo,
  active = 'overview',
  projectPath,
}: {
  lang: Lang
  nickname: string
  name: string
  photo?: string
  active?: View
  projectPath?: string
}) {
  const [mode, setMode] = useState<'dark' | 'light'>('dark')
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const ar = lang === 'ar'
  const other = ar ? 'en' : 'ar'

  useEffect(() => {
    let initial: 'dark' | 'light' = 'dark'
    try {
      const saved = localStorage.getItem('theme')
      if (saved === 'dark' || saved === 'light') initial = saved
      else initial = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    } catch { /* storage can be unavailable */ }
    setMode(initial)
    document.documentElement.dataset.theme = initial
  }, [])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const closeOnDesktop = () => {
      if (window.matchMedia('(min-width: 901px)').matches) setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    window.addEventListener('resize', closeOnDesktop)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('resize', closeOnDesktop)
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    const onResize = () => { if (window.innerWidth > 900) setOpen(false) }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const changeTheme = () => {
    const next = mode === 'dark' ? 'light' : 'dark'
    setMode(next)
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* storage can be unavailable */ }
  }

  const items = [
    { id: 'overview' as const, href: `/${lang}`, label: ar ? 'الرئيسية' : 'Overview' },
    { id: 'web' as const, href: `/${lang}/web`, label: ar ? 'الويب' : 'Web', icon: Layers3 },
    { id: 'embedded' as const, href: `/${lang}/embedded`, label: ar ? 'Embedded وIoT' : 'Embedded & IoT', icon: Cpu },
    { id: 'ai' as const, href: `/${lang}/ai`, label: ar ? 'الذكاء الاصطناعي' : 'AI & Automation', icon: Sparkles },
    { id: 'projects' as const, href: `/${lang}/projects`, label: ar ? 'المشاريع' : 'Projects' },
    { id: 'cv' as const, href: `/${lang}/cv`, label: 'CV', icon: FileText },
  ]

  return (
    <header className={`site-header${open ? ' is-open' : ''}`} dir={ar ? 'rtl' : 'ltr'}>
      <a className="site-brand" href={`/${lang}`} aria-label={name}>
        {photo ? <img src={photo} alt="" width={38} height={38} /> : <span className="site-brand-mark">A4</span>}
        <span><b>{nickname || name}</b><small>{ar ? 'هندسة البرمجيات والهاردوير' : 'SOFTWARE × HARDWARE'}</small></span>
      </a>
      <nav className="site-nav" aria-label={ar ? 'التنقل الرئيسي' : 'Primary navigation'}>
        {items.map((item) => {
          const Icon = item.icon
          return <a key={item.id} href={item.href} className={active === item.id ? 'is-active' : ''} onClick={() => setOpen(false)}>{Icon && <Icon size={15} aria-hidden="true" />}{item.label}</a>
        })}
        <a className="site-contact-link" href={`/${lang}#contact`} onClick={() => setOpen(false)}>{ar ? 'تواصل' : 'Contact'}</a>
      </nav>
      <div className="site-tools">
        <a className="site-tool" href={`/${other}${projectPath || ''}`} aria-label={ar ? 'Switch to English' : 'التبديل إلى العربية'} title={ar ? 'English' : 'العربية'}><Globe2 size={16} /><span>{ar ? 'EN' : 'عربي'}</span></a>
        <button className="site-tool" type="button" onClick={changeTheme} aria-label={mode === 'dark' ? (ar ? 'الوضع الفاتح' : 'Light theme') : (ar ? 'الوضع الداكن' : 'Dark theme')} title={mode === 'dark' ? 'Light theme' : 'Dark theme'}>{mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</button>
        <a className="site-tool site-github" href="https://github.com/ahmed4k4" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={16} /></a>
        <button ref={menuButton} className="site-menu-toggle" type="button" aria-expanded={open} aria-controls="site-mobile-nav" aria-label={open ? (ar ? 'إغلاق القائمة' : 'Close navigation') : (ar ? 'فتح القائمة' : 'Open navigation')} onClick={() => setOpen(v => !v)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      <div className="site-mobile-panel" id="site-mobile-nav" aria-hidden={!open}>
        {items.map((item) => <a key={item.id} href={item.href} className={active === item.id ? 'is-active' : ''} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{item.label}</a>)}
        <a href={`/${lang}#contact`} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{ar ? 'تواصل' : 'Contact'}</a>
      </div>
    </header>
  )
}
