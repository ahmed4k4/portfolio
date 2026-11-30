'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import ProjectCard, { type CardProject } from './ProjectCard'
import type { Lang } from '../src/core/src'
import { ui } from '../lib/ui'

const matches = (p: CardProject, cat: string) =>
  cat === 'all' || p.categoryId === cat ||
  (cat === 'web' && p.tags.some((x) => ['Web Integration', 'Web Product', 'Conversational UI'].includes(x))) ||
  (cat === 'ai' && p.tags.some((x) => ['AI Integration', 'Machine Learning', 'Computer Vision'].includes(x)))

export default function WorkSection({ lang, projects, categories }: { lang: Lang; projects: CardProject[]; categories: { id: string; name: string }[] }) {
  const t = ui(lang)
  const [cat, setCat] = useState('all')
  const names = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c.name])), [categories])
  const shown = useMemo(() => projects.filter((p) => matches(p, cat)).slice(0, 6), [projects, cat])
  return (
    <>
      <div className="chips rv" role="group" aria-label={t.nav.projects}>
        <button type="button" aria-pressed={cat === 'all'} onClick={() => setCat('all')}>{t.all}<small>{projects.length}</small></button>
        {categories.map((k) => <button type="button" key={k.id} aria-pressed={cat === k.id} onClick={() => setCat(k.id)}>{k.name}<small>{projects.filter((p) => p.categoryId === k.id).length}</small></button>)}
      </div>
      {shown.length === 0 ? <p className="muted">{t.empty}</p> : <div className="grid grid-projects" key={cat}>{shown.map((p) => <ProjectCard key={p.id} project={p} lang={lang} categoryName={names[p.categoryId]} />)}</div>}
      <p className="section-more"><Link className="btn btn-ghost" href={`/${lang}/projects`}>{lang === 'ar' ? `كل المشاريع (${projects.length})` : `Browse all ${projects.length} projects`}<ArrowUpRight size={16} aria-hidden="true" /></Link></p>
    </>
  )
}
