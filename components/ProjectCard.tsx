import Link from 'next/link'
import { ArrowUpRight, Github } from 'lucide-react'
import type { Lang, Project } from '../src/core/src'
import { ui } from '../lib/ui'

/** Small, language-resolved shape so only what a card needs is sent to the browser. */
export type CardProject = { id: string; categoryId: string; stage: Project['stage']; title: string; summary: string; tags: string[]; url: string; cover: string }
export default function ProjectCard({ project, lang, categoryName, priority = false }: { project: CardProject; lang: Lang; categoryName?: string; priority?: boolean }) {
  const t = ui(lang)
  const hasRepo = project.url && project.url !== '#'
  return (
    <article className="card project tilt rv">
      <Link className="project-cover" href={`/${lang}/work/${project.id}`} tabIndex={-1} aria-hidden="true">
        {project.cover ? <img src={project.cover} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" width={640} height={360} /> : <span>{project.title}</span>}
      </Link>
      <div className="project-body">
        <div className="project-meta">
          {categoryName && <span>{categoryName}</span>}
          <span className="stage" data-stage={project.stage}>{t.stages[project.stage]}</span>
        </div>
        <h3><Link href={`/${lang}/work/${project.id}`}>{project.title}</Link></h3>
        <p>{project.summary}</p>
        <ul className="tags" aria-label={t.stack}>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        <div className="project-actions">
          <Link className="link-arrow" href={`/${lang}/work/${project.id}`}>{t.viewCase}<ArrowUpRight size={15} aria-hidden="true" /></Link>
          {hasRepo && <a className="link-quiet" href={project.url} target="_blank" rel="noreferrer" data-track="project_click" data-project={project.id} data-kind="external"><Github size={14} aria-hidden="true" />{t.source}</a>}
        </div>
      </div>
    </article>
  )
}
