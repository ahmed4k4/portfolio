'use client'
import { ArrowUpRight, RefreshCw, Star } from 'lucide-react'
import type { Lang } from '../src/core/src'
import { fmtNumber, locale, ui } from '../lib/ui'
import { useGitHubStats } from './useGitHubStats'
import { CountUp } from './Motion'
import type { GitHubStatsPayload } from '../lib/github-stats'

const commentsLabel = (t: ReturnType<typeof ui>['gh'], scope?: GitHubStatsPayload['commentsScope']) =>
  scope === 'recent' ? t.commentsRecent : scope === 'threads' ? t.commentsThreads : t.commentsAll

const LANG_COLORS = ['var(--signal)', 'var(--copper)', '#7ee0a8', '#a99bff', '#ff8aa1', '#e6d36f']

/** Compact readout used inside the hero. */
export function GitHubHeroMetrics({ lang, projects }: { lang: Lang; projects: number }) {
  const t = ui(lang).gh
  const { data } = useGitHubStats()
  const comments = data?.publicComments ?? null
  const all = [
    { label: lang === 'ar' ? 'دراسات حالة في الموقع' : 'Portfolio case studies', value: projects as number | null, static: true },
    { label: lang === 'ar' ? 'مستودعات GitHub' : 'GitHub repositories', value: data?.publicRepositories ?? null, static: false },
    { label: data?.commitsTotal != null ? t.commitsAll : t.commits, value: data?.commitsTotal ?? data?.commitsLastYear ?? null, static: false },
    comments !== null
      ? { label: commentsLabel(t, data?.commentsScope), value: comments, static: false }
      : { label: t.followers, value: data?.followers ?? null, static: false },
  ]
  // While loading every live tile counts up from 0; once loaded, a tile whose value is unknown is hidden, never shown as a dash.
  const items = data ? all.filter((item) => item.static || item.value !== null) : all
  return (
    <div className="readout rv" role="group" aria-label={t.title}>
      <dl>{items.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.static ? fmtNumber(item.value, lang) : <CountUp value={item.value} format={(n) => fmtNumber(n, lang)} />}</dd></div>)}</dl>
      <p className="readout-note"><i className="live-dot" aria-hidden="true" />{t.title}</p>
    </div>
  )
}

/** Full live panel: totals, languages and the latest repositories. */
export default function GitHubStats({ lang, showRepos = true }: { lang: Lang; showRepos?: boolean }) {
  const t = ui(lang).gh
  const { data, loading, failed, reload } = useGitHubStats()
  const tiles = data ? [
    { label: t.repos, value: data.publicRepositories },
    { label: t.stars, value: data.stars },
    { label: t.forks, value: data.forks },
    { label: t.followers, value: data.followers },
    { label: t.prs, value: data.pullRequests },
    { label: t.issues, value: data.issues },
    { label: data.commitsTotal !== null ? t.commitsAll : t.commits, value: data.commitsTotal ?? data.commitsLastYear },
    { label: commentsLabel(t, data.commentsScope), value: data.publicComments },
  ].filter((tile) => tile.value !== null) : []
  const total = data?.languages.reduce((sum, l) => sum + l.count, 0) || 1
  const scope = data ? (data.commentsScope === 'all-time' ? t.scopeAll : data.commentsScope === 'threads' ? t.scopeThreads : data.commentsScope === 'recent' ? t.scopeRecent : t.scopeNone) : ''
  const source = data ? (data.source === 'live' ? t.sourceLive : data.source === 'snapshot' ? t.sourceSnapshot : data.source === 'last-known' ? t.sourceLast : t.sourcePublic) : ''

  return (
    <section className="card gh rv" aria-labelledby="gh-title">
      <header className="gh-head">
        <div><h2 id="gh-title"><i className="live-dot" aria-hidden="true" />{t.title}</h2><p>{t.lead}</p></div>
        <a className="btn btn-ghost" href="https://github.com/ahmed4k4" target="_blank" rel="noreferrer">{t.open}<ArrowUpRight size={16} aria-hidden="true" /></a>
      </header>
      {loading && !data ? <p className="gh-state" role="status">{t.loading}</p> : failed && !data ? (
        <div className="gh-state" role="alert"><span>{t.failed}</span><button className="btn btn-ghost" type="button" onClick={reload}><RefreshCw size={14} aria-hidden="true" />{t.retry}</button></div>
      ) : data && <>
        <div className="gh-grid">{tiles.map((tile) => <div key={tile.label}><b><CountUp value={tile.value} format={(n) => fmtNumber(n, lang)} /></b><span>{tile.label}</span></div>)}</div>
        {data.languages.length > 0 && <div className="gh-langs">
          <h3>{t.languages}</h3>
          <div className="lang-bar" aria-hidden="true">{data.languages.map((l, i) => <i key={l.name} style={{ flexGrow: l.count / total, background: LANG_COLORS[i % LANG_COLORS.length] }} />)}</div>
          <ul>{data.languages.map((l, i) => <li key={l.name}><i style={{ background: LANG_COLORS[i % LANG_COLORS.length] }} aria-hidden="true" />{l.name}<small>{l.count}</small></li>)}</ul>
        </div>}
        {showRepos && data.repos.length > 0 && <div className="gh-repos">
          <h3>{t.latest}</h3>
          <ul>{data.repos.map((r) => <li key={r.name}><a href={r.url} target="_blank" rel="noreferrer"><b>{r.name}</b><span>{r.description || '—'}</span><small>{r.language && <em>{r.language}</em>}<Star size={12} aria-hidden="true" />{r.stars}</small></a></li>)}</ul>
        </div>}
        <p className="gh-foot">{t.updated}: {new Date(data.updatedAt).toLocaleString(locale(lang))} · {source}<br />{scope} {t.publicOnly}</p>
      </>}
    </section>
  )
}
