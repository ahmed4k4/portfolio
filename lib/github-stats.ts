/**
 * GitHub statistics for the portfolio.
 *
 * Sources, best first. They are MERGED: the first source that answers is the base, and any number it could
 * not provide is filled from the next one, so a single rate-limited call can never blank a tile.
 *  1. live GraphQL  – when GITHUB_TOKEN / GH_STATS_TOKEN is set on the server (exact, all-time)
 *  2. snapshot      – assets/github-stats.json written by the profile repo workflow (no secret needed)
 *  3. public REST   – repos / followers / stars / forks + search totals (each call isolated and time-boxed)
 *  4. last known    – src/core/content/github-fallback.json (numbers confirmed on the live site)
 * A number that is unknown everywhere is `null`; the UI hides that tile instead of printing a dash.
 */
import fallback from '../src/core/content/github-fallback.json'

export const GITHUB_USER = 'ahmed4k4'
const SNAPSHOT_URL = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_USER}/main/assets/github-stats.json`
const REVALIDATE = 1800
const TIMEOUT = 9000

export type GitHubRepo = { name: string; description: string | null; url: string; language: string | null; stars: number; pushedAt: string }

export type GitHubStatsPayload = {
  username: string
  publicRepositories: number | null
  followers: number | null
  stars: number | null
  forks: number | null
  pullRequests: number | null
  issues: number | null
  commitsLastYear: number | null
  commitsTotal: number | null
  publicComments: number | null
  commentsScope: 'all-time' | 'threads' | 'recent' | 'unavailable'
  languages: { name: string; count: number }[]
  repos: GitHubRepo[]
  source: 'live' | 'snapshot' | 'public-api' | 'last-known'
  updatedAt: string
}

const token = () => process.env.GITHUB_TOKEN || process.env.GH_STATS_TOKEN || process.env.GH_TOKEN
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const baseHeaders = (): Record<string, string> => ({
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'ahmed4k4-portfolio',
  ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
})

async function rest<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, { headers: baseHeaders(), signal: AbortSignal.timeout(TIMEOUT), next: { revalidate: REVALIDATE } })
  if (!res.ok) throw new Error(`GitHub REST ${path} → ${res.status}`)
  return res.json() as Promise<T>
}

/** One isolated number from the search API; null on any failure. */
async function searchTotal(kind: 'issues' | 'commits', query: string): Promise<number | null> {
  try { return num((await rest<{ total_count: number }>(`/search/${kind}?q=${query}&per_page=1`)).total_count) } catch { return null }
}

const LIVE_QUERY = `query($login:String!){user(login:$login){
  followers{totalCount}
  repositories(ownerAffiliations:OWNER,privacy:PUBLIC,first:100,orderBy:{field:PUSHED_AT,direction:DESC}){
    totalCount nodes{isFork name description url pushedAt stargazerCount forkCount primaryLanguage{name}}}
  issueComments{totalCount} commitComments{totalCount} repositoryDiscussionComments{totalCount}
  pullRequests{totalCount} issues{totalCount}
  contributionsCollection{totalCommitContributions}
}}`

type LiveUser = {
  followers: { totalCount: number }
  repositories: { totalCount: number; nodes: { isFork: boolean; name: string; description: string | null; url: string; pushedAt: string; stargazerCount: number; forkCount: number; primaryLanguage: { name: string } | null }[] }
  issueComments: { totalCount: number }; commitComments: { totalCount: number }; repositoryDiscussionComments: { totalCount: number }
  pullRequests: { totalCount: number }; issues: { totalCount: number }
  contributionsCollection: { totalCommitContributions: number }
}

function languagesOf(nodes: { primaryLanguage: { name: string } | null }[]) {
  const map = new Map<string, number>()
  for (const n of nodes) if (n.primaryLanguage?.name) map.set(n.primaryLanguage.name, (map.get(n.primaryLanguage.name) || 0) + 1)
  return [...map].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 6)
}

async function fromLive(): Promise<GitHubStatsPayload> {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...baseHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: LIVE_QUERY, variables: { login: GITHUB_USER } }),
    signal: AbortSignal.timeout(TIMEOUT),
    next: { revalidate: REVALIDATE },
  })
  if (!res.ok) throw new Error(`GraphQL ${res.status}`)
  const body = await res.json() as { data?: { user?: LiveUser }; errors?: unknown }
  const u = body.data?.user
  if (!u || body.errors) throw new Error('GraphQL returned no user')
  const nodes = u.repositories.nodes.filter((n) => !n.isFork)
  return {
    username: GITHUB_USER,
    publicRepositories: u.repositories.totalCount,
    followers: u.followers.totalCount,
    stars: nodes.reduce((a, n) => a + n.stargazerCount, 0),
    forks: nodes.reduce((a, n) => a + n.forkCount, 0),
    pullRequests: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    commitsLastYear: u.contributionsCollection.totalCommitContributions,
    commitsTotal: null, // GraphQL has no all-time commit total; the merge below fills it from search/snapshot
    publicComments: u.issueComments.totalCount + u.commitComments.totalCount + u.repositoryDiscussionComments.totalCount,
    commentsScope: 'all-time',
    languages: languagesOf(nodes),
    repos: nodes.slice(0, 6).map((n) => ({ name: n.name, description: n.description, url: n.url, language: n.primaryLanguage?.name ?? null, stars: n.stargazerCount, pushedAt: n.pushedAt })),
    source: 'live',
    updatedAt: new Date().toISOString(),
  }
}

type Snapshot = {
  username?: string; public_repositories?: number; followers?: number; stars?: number; forks?: number
  comments_total?: number | null; pull_requests_opened?: number | null; issues_opened?: number | null; commits_last_year?: number | null; commits_total?: number | null
  languages?: Record<string, number>; updated?: string
  recent_repositories?: { name: string; description: string | null; url: string; language: string | null; stars: number; pushed_at: string }[]
  comment_breakdown?: { source?: string }
}

async function fromSnapshot(): Promise<GitHubStatsPayload> {
  const res = await fetch(SNAPSHOT_URL, { signal: AbortSignal.timeout(TIMEOUT), next: { revalidate: REVALIDATE } })
  if (!res.ok) throw new Error(`Snapshot ${res.status}`)
  const s = await res.json() as Snapshot
  if (s.username !== GITHUB_USER) throw new Error('Snapshot belongs to another account')
  const parsed = s.updated ? new Date(s.updated.replace(' UTC', 'Z').replace(' ', 'T')) : new Date()
  const source = s.comment_breakdown?.source
  const total = num(s.comments_total)
  return {
    username: GITHUB_USER,
    publicRepositories: num(s.public_repositories), followers: num(s.followers), stars: num(s.stars), forks: num(s.forks),
    pullRequests: num(s.pull_requests_opened), issues: num(s.issues_opened), commitsLastYear: num(s.commits_last_year), commitsTotal: num(s.commits_total),
    publicComments: total,
    commentsScope: total === null || source === 'unavailable' ? 'unavailable' : source === 'recent-events' ? 'recent' : source === 'search-threads' ? 'threads' : 'all-time',
    languages: Object.entries(s.languages || {}).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    repos: (s.recent_repositories || []).slice(0, 6).map((r) => ({ name: r.name, description: r.description, url: r.url, language: r.language, stars: r.stars, pushedAt: r.pushed_at })),
    source: 'snapshot',
    updatedAt: Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString(),
  }
}

async function fromPublicApi(): Promise<GitHubStatsPayload> {
  // Profile + repositories are cheap and not search-limited; this is the only call that must succeed.
  const profile = await rest<{ public_repos: number; followers: number }>(`/users/${GITHUB_USER}`)
  const repos = await rest<{ name: string; description: string | null; html_url: string; pushed_at: string; fork: boolean; stargazers_count: number; forks_count: number; language: string | null }[]>(`/users/${GITHUB_USER}/repos?type=owner&per_page=100&sort=pushed`).catch(() => [])
  const own = repos.filter((r) => !r.fork)
  const langs = new Map<string, number>()
  own.forEach((r) => r.language && langs.set(r.language, (langs.get(r.language) || 0) + 1))
  // Search totals: each isolated, so one 403 never blanks the others.
  const [pr, issues, commits, threads] = await Promise.all([
    searchTotal('issues', `author:${GITHUB_USER}+type:pr+is:public`),
    searchTotal('issues', `author:${GITHUB_USER}+type:issue+is:public`),
    searchTotal('commits', `author:${GITHUB_USER}`),
    searchTotal('issues', `commenter:${GITHUB_USER}+is:public`),
  ])
  return {
    username: GITHUB_USER,
    publicRepositories: profile.public_repos, followers: profile.followers,
    stars: own.reduce((a, r) => a + r.stargazers_count, 0), forks: own.reduce((a, r) => a + r.forks_count, 0),
    pullRequests: pr, issues, commitsLastYear: null, commitsTotal: commits,
    publicComments: threads, commentsScope: threads === null ? 'unavailable' : 'threads',
    languages: [...langs].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    repos: own.slice(0, 6).map((r) => ({ name: r.name, description: r.description, url: r.html_url, language: r.language, stars: r.stargazers_count, pushedAt: r.pushed_at })),
    source: 'public-api', updatedAt: new Date().toISOString(),
  }
}

/** Numbers that were confirmed on the live site. Only non-null entries are used. */
function lastKnown(): GitHubStatsPayload {
  const f = fallback as Record<string, number | null | string | undefined>
  const total = num(f.publicComments)
  return {
    username: GITHUB_USER,
    publicRepositories: num(f.publicRepositories), followers: num(f.followers), stars: num(f.stars), forks: num(f.forks),
    pullRequests: num(f.pullRequests), issues: num(f.issues), commitsLastYear: null, commitsTotal: num(f.commitsTotal),
    publicComments: total, commentsScope: total === null ? 'unavailable' : 'threads',
    languages: [], repos: [], source: 'last-known', updatedAt: typeof f.updated === 'string' ? f.updated : new Date().toISOString(),
  }
}

const NUMERIC = ['publicRepositories', 'followers', 'stars', 'forks', 'pullRequests', 'issues', 'commitsLastYear', 'commitsTotal', 'publicComments'] as const
const complete = (p: GitHubStatsPayload) => NUMERIC.every((k) => k === 'commitsLastYear' || p[k] !== null)

/** Fill every missing number in `base` from `extra`, never overwriting a real value. */
function fill(base: GitHubStatsPayload, extra: GitHubStatsPayload): GitHubStatsPayload {
  const out = { ...base }
  for (const k of NUMERIC) if (out[k] === null && extra[k] !== null) out[k] = extra[k]
  if (base.publicComments === null && out.publicComments !== null) out.commentsScope = extra.commentsScope
  if (!out.languages.length) out.languages = extra.languages
  if (!out.repos.length) out.repos = extra.repos
  return out
}

export async function getGitHubStats(): Promise<GitHubStatsPayload> {
  const attempts = [...(token() ? [fromLive] : []), fromSnapshot, fromPublicApi]
  let merged: GitHubStatsPayload | null = null
  for (const attempt of attempts) {
    if (merged && complete(merged)) break
    try {
      const next = await attempt()
      merged = merged ? fill(merged, next) : next
    } catch (error) { console.warn('[github-stats]', (error as Error).message) }
  }
  const known = lastKnown()
  if (!merged) return known
  return fill(merged, known)
}
