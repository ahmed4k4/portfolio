import { NextResponse } from 'next/server'
import { getGitHubStats } from '../../../lib/github-stats'

export const runtime = 'nodejs'
export const revalidate = 1800

export async function GET() {
  try {
    const data = await getGitHubStats()
    return NextResponse.json(data, { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400' } })
  } catch (error) {
    console.error('[github-stats] all sources failed', error)
    return NextResponse.json({ error: 'GitHub statistics are temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
