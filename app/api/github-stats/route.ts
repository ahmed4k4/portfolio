import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const revalidate = 3600

const USERNAME = 'ahmed4k4'
const API = 'https://api.github.com'

type GitHubProfile = { public_repos?: number; followers?: number }
type GitHubRepo = { fork?: boolean; stargazers_count?: number; forks_count?: number; open_issues_count?: number }
type GitHubEvent = { type?: string; created_at?: string }
const COMMENT_EVENT_TYPES = ['IssueCommentEvent', 'PullRequestReviewCommentEvent', 'CommitCommentEvent'] as const

async function github<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Ahmed4k4-Portfolio',
  }
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API}${path}`, { headers, next: { revalidate: 3600 } })
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${path}`)
  return response.json() as Promise<T>
}

export async function GET() {
  try {
    const profile = await github<GitHubProfile>(`/users/${USERNAME}`)
    const allRepos: GitHubRepo[] = []
    for (let page = 1; page <= 10; page += 1) {
      const batch = await github<GitHubRepo[]>(`/users/${USERNAME}/repos?type=owner&per_page=100&page=${page}&sort=updated`)
      allRepos.push(...batch)
      if (batch.length < 100) break
    }
    const repos = allRepos.filter((repo) => !repo.fork)
    const eventsResult = await Promise.allSettled([1, 2, 3].map((page) => github<GitHubEvent[]>(`/users/${USERNAME}/events/public?per_page=100&page=${page}`)))
    const successfulEventPages = eventsResult.filter((result): result is PromiseFulfilledResult<GitHubEvent[]> => result.status === 'fulfilled')
    const events = successfulEventPages.flatMap((result) => result.value)
    const commentsAvailable = successfulEventPages.length > 0
    const recentCommentBreakdown = {
      issueComments: events.filter((event) => event.type === 'IssueCommentEvent').length,
      pullRequestReviewComments: events.filter((event) => event.type === 'PullRequestReviewCommentEvent').length,
      commitComments: events.filter((event) => event.type === 'CommitCommentEvent').length,
    }
    const payload = {
      username: USERNAME,
      publicRepositories: typeof profile.public_repos === 'number' ? profile.public_repos : null,
      followers: typeof profile.followers === 'number' ? profile.followers : null,
      stars: repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0),
      forks: repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0),
      openIssuesAndPullRequests: repos.reduce((sum, repo) => sum + (repo.open_issues_count || 0), 0),
      recentCommentEvents: commentsAvailable ? COMMENT_EVENT_TYPES.reduce((sum, type) => sum + events.filter((event) => event.type === type).length, 0) : null,
      recentCommentBreakdown: commentsAvailable ? recentCommentBreakdown : null,
      eventsScanned: events.length,
      updatedAt: new Date().toISOString(),
      commentsNote: 'Recent public issue, pull-request-review and commit comment events among up to 300 events returned by GitHub. Not a lifetime comment total.',
    }
    return NextResponse.json(payload, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
  } catch (error) {
    console.error('[github-stats] Unable to load GitHub metrics', error)
    return NextResponse.json({ error: 'GitHub metrics are temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
