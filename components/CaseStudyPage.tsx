import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Content, I18n, Lang, Project } from '../src/core/src'
import { tr } from '../src/core/src'
import { ui } from '../lib/ui'
import PageShell from './PageShell'
import Scene3D, { type SceneVariant, type LayerKind } from './Scene3D'

const VARIANT: Record<string, SceneVariant> = { web: 'cube', ai: 'orbit', embedded: 'stack', hardware: 'stack', robotics: 'orbit' }

const LAYER_OF: Record<string, string> = { web: 'web', embedded: 'embedded', hardware: 'embedded', robotics: 'embedded', ai: 'ai' }

export default function CaseStudyPage({ lang, data, project }: { lang: Lang; data: Content; project: Project }) {
  const t = ui(lang)
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft
  const block = (label: string, value: I18n) => (tr(value, lang) ? <section className="case-block"><h2>{label}</h2><p>{tr(value, lang)}</p></section> : null)
  const category = data.categories.find((c) => c.id === project.categoryId)
  const related = data.projects.filter((p) => p.status === 'published' && p.id !== project.id && p.categoryId === project.categoryId).slice(0, 3)
  return (
    <PageShell lang={lang} data={data} active="projects" otherPath={`/work/${project.id}`}>
      <article className="page case">
        <Link className="link-quiet back" href={`/${lang}/projects`}><Back size={15} aria-hidden="true" />{t.back}</Link>
        <header className="case-head has-scene">
          <div>
          <div className="project-meta">{category && <span>{tr(category.name, lang)}</span>}<span className="stage" data-stage={project.stage}>{t.stages[project.stage]}</span></div>
          <h1>{tr(project.title, lang)}</h1>
          <p className="lead">{tr(project.summary, lang)}</p>
          <ul className="tags" aria-label={t.stack}>{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          </div>
          <Scene3D variant={VARIANT[project.categoryId] ?? 'orbit'} size="sm" reveal="zoom" />
        </header>
        {project.gallery?.length > 0 && <div className="case-gallery">{project.gallery.slice(0, 3).map((src, i) => (
          <figure key={src}><img src={src} alt={`${tr(project.title, lang)} — ${t.gallery[i]}`} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" /><figcaption>{t.gallery[i]}</figcaption></figure>
        ))}</div>}
        <div className="case-grid">
          {block(t.role, project.caseStudy.role)}{block(t.problem, project.caseStudy.problem)}{block(t.solution, project.caseStudy.solution)}
          {block(t.architecture, project.caseStudy.architecture)}{block(t.result, project.caseStudy.result)}
        </div>
        <div className="sec-scene case-scene hide-lite"><p className="muted">{lang === 'ar' ? 'هيكل المشروع طبقة فوق طبقة.' : 'The project, layer by layer.'}</p><Scene3D variant="layers" kind={(LAYER_OF[project.categoryId] ?? 'web') as LayerKind} lang={lang} size="sm" reveal="zoom" /></div>
        {project.url && project.url !== '#' && <a className="btn btn-primary" href={project.url} target="_blank" rel="noopener noreferrer" data-track="project_click" data-project={project.id} data-kind="external">{t.visit}<ArrowUpRight size={16} aria-hidden="true" /></a>}
        {related.length > 0 && (
          <nav className="case-related" aria-labelledby="related-title">
            <h2 id="related-title">{lang === 'ar' ? 'مشاريع ذات صلة' : 'Related projects'}</h2>
            <ul>{related.map((p) => <li key={p.id}><Link href={`/${lang}/work/${p.id}`}>{tr(p.title, lang)}</Link></li>)}</ul>
          </nav>
        )}
      </article>
    </PageShell>
  )
}
