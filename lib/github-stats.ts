/**
 * GitHub statistics for the portfolio. Three sources, best first:
 *  1. live GraphQL  – when GITHUB_TOKEN / GH_STATS_TOKEN is set on the server (accurate, all-time)
 *  2. snapshot      – assets/github-stats.json written by the profile repo workflow (needs no manual secret)
 *  3. public REST   – repos / followers / stars / forks (+ recent comments from the public events feed)
 * Unknown values are `null` (rendered as "—"). A missing value is never shown as 0.
 */
export const GITHUB_USER = 'ahmed4k4'
const SNAPSHOT_URL = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_USER}/main/assets/github-stats.json`
const REVALIDATE = 1800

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
  source: 'live' | 'snapshot' | 'public-api'
  updatedAt: string
}

const token = () => process.env.GITHUB_TOKEN || process.env.GH_STATS_TOKEN || process.env.GH_TOKEN
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const baseHeaders = (): Record<string, string> => ({
  Accept: 'application/vnd.github+json',
  'User-Agent': 'ahmed4k4-portfolio',
  ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
})

async function rest<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, { headers: baseHeaders(), next: { revalidate: REVALIDATE } })
  if (!res.ok) throw new Error(`GitHub REST ${path} → ${res.status}`)
  return res.json() as Promise<T>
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
    commitsTotal: null,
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
  const res = await fetch(SNAPSHOT_URL, { next: { revalidate: REVALIDATE } })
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
  const profile = await rest<{ public_repos: number; followers: number }>(`/users/${GITHUB_USER}`)
  const repos = await rest<{ name: string; description: string | null; html_url: string; pushed_at: string; fork: boolean; stargazers_count: number; forks_count: number; language: string | null }[]>(`/users/${GITHUB_USER}/repos?type=owner&per_page=100&sort=pushed`)
  const own = repos.filter((r) => !r.fork)
  const langs = new Map<string, number>()
  own.forEach((r) => r.language && langs.set(r.language, (langs.get(r.language) || 0) + 1))
  const count = async (path: string) => { try { return num((await rest<{ total_count: number }>(path)).total_count) } catch { return null } }
  const [pr, issues, commits] = await Promise.all([
    count(`/search/issues?q=author:${GITHUB_USER}+type:pr+is:public&per_page=1`),
    count(`/search/issues?q=author:${GITHUB_USER}+type:issue+is:public&per_page=1`),
    count(`/search/commits?q=author:${GITHUB_USER}&per_page=1`),
  ])
  const totals = { pr, issues, commits }
  // All-time and unauthenticated: how many public issues / pull requests this account has commented on.
  let comments: number | null = null
  let scope: GitHubStatsPayload['commentsScope'] = 'unavailable'
  try {
    const found = await rest<{ total_count: number }>(`/search/issues?q=commenter:${GITHUB_USER}+is:public&per_page=1`)
    comments = num(found.total_count); if (comments !== null) scope = 'threads'
  } catch { /* search rate-limited – try the recent-events feed */ }
  if (comments === null) {
    try {
      const events = await rest<{ type: string }[]>(`/users/${GITHUB_USER}/events/public?per_page=100`)
      const recent = events.filter((e) => ['IssueCommentEvent', 'PullRequestReviewCommentEvent', 'CommitCommentEvent'].includes(e.type)).length
      if (recent > 0) { comments = recent; scope = 'recent' }
    } catch { /* leave unknown */ }
  }
  return {
    username: GITHUB_USER,
    publicRepositories: profile.public_repos, followers: profile.followers,
    stars: own.reduce((a, r) => a + r.stargazers_count, 0), forks: own.reduce((a, r) => a + r.forks_count, 0),
    pullRequests: totals.pr, issues: totals.issues, commitsLastYear: null, commitsTotal: totals.commits,
    publicComments: comments, commentsScope: scope,
    languages: [...langs].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    repos: own.slice(0, 6).map((r) => ({ name: r.name, description: r.description, url: r.html_url, language: r.language, stars: r.stargazers_count, pushedAt: r.pushed_at })),
    source: 'public-api', updatedAt: new Date().toISOString(),
  }
}

export async function getGitHubStats(): Promise<GitHubStatsPayload> {
  const attempts = [...(token() ? [fromLive] : []), fromSnapshot, fromPublicApi]
  let last: unknown
  for (const attempt of attempts) {
    try { return await attempt() } catch (error) { last = error; console.warn('[github-stats]', (error as Error).message) }
  }
  throw last instanceof Error ? last : new Error('GitHub statistics unavailable')
}
