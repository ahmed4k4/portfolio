'use client'
import { useCallback, useEffect, useState } from 'react'
import type { GitHubStatsPayload } from '../lib/github-stats'
import { track } from '../lib/analytics-client'

let cache: { data: GitHubStatsPayload; at: number } | null = null
let inflight: Promise<GitHubStatsPayload> | null = null
const TTL = 5 * 60 * 1000

function load(force: boolean): Promise<GitHubStatsPayload> {
  if (!force && cache && Date.now() - cache.at < TTL) return Promise.resolve(cache.data)
  if (inflight) return inflight
  inflight = fetch('/api/github-stats', { cache: 'no-store' })
    .then((res) => { if (!res.ok) { track('api_failure', { props: { endpoint: '/api/github-stats', status: res.status } }); throw new Error(`stats ${res.status}`) }; return res.json() as Promise<GitHubStatsPayload> })
    .then((data) => { cache = { data, at: Date.now() }; return data })
    .finally(() => { inflight = null })
  return inflight
}

/** Shared by the hero strip and the full panel: one request, cached for a few minutes. */
export function useGitHubStats() {
  const [data, setData] = useState<GitHubStatsPayload | null>(cache?.data ?? null)
  const [loading, setLoading] = useState(!cache)
  const [failed, setFailed] = useState(false)
  const run = useCallback((force = false) => {
    setLoading(true); setFailed(false)
    load(force).then(setData).catch(() => setFailed(true)).finally(() => setLoading(false))
  }, [])
  useEffect(() => { run() }, [run])
  return { data, loading, failed, reload: () => run(true) }
}
