import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const revalidate = 3600
const SNAPSHOT_URL = 'https://raw.githubusercontent.com/ahmed4k4/ahmed4k4/main/assets/github-stats.json'

type Snapshot = { username: string; public_repositories: number; followers: number; stars: number; forks: number; open_issues_and_pull_requests: number; comments_total: number; comment_breakdown: { issue_comments: number; pull_request_review_comments: number; commit_comments: number; comments_total: number; comment_records_scanned: number; scope: string }; updated: string; comment_metric_note: string }

export async function GET() {
  try {
    const response = await fetch(SNAPSHOT_URL, { next: { revalidate: 3600 }, headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error(`GitHub snapshot returned ${response.status}`)
    const s = await response.json() as Snapshot
    if (s.username !== 'ahmed4k4' || typeof s.comments_total !== 'number') throw new Error('GitHub snapshot schema is invalid')
    return NextResponse.json({
      username: s.username, publicRepositories: s.public_repositories, followers: s.followers,
      stars: s.stars, forks: s.forks, openIssuesAndPullRequests: s.open_issues_and_pull_requests,
      recentCommentEvents: s.comments_total,
      recentCommentBreakdown: { issueComments: s.comment_breakdown.issue_comments, pullRequestReviewComments: s.comment_breakdown.pull_request_review_comments, commitComments: s.comment_breakdown.commit_comments },
      eventsScanned: s.comment_breakdown.comment_records_scanned, updatedAt: new Date(s.updated).toISOString(),
      commentsNote: s.comment_metric_note, commentScope: s.comment_breakdown.scope,
    }, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
  } catch (error) {
    console.error('[github-stats] GitHub snapshot unavailable; run the profile repository Actions workflow.', error)
    return NextResponse.json({ error: 'GitHub statistics are not available yet. Ensure the ahmed4k4 profile repository workflow has completed successfully.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
