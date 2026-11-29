'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight, GitFork, MessageSquare, Star, Users, GitBranch, RefreshCw } from 'lucide-react'
import type { Lang } from '../src/core/src'

type GitHubStatsData = {
  username: string
  publicRepositories: number | null
  followers: number | null
  stars: number | null
  forks: number | null
  openIssuesAndPullRequests: number | null
  publicComments: number | null
  commentBreakdown: { issues: number; pullRequests: number; pullRequestReviewComments: number; pullRequestReviews: number; discussionsAndReplies: number; commitComments: number } | null
  updatedAt: string
  commentsNote: string
}

const labels = {
  en: {
    eyebrow: 'LIVE PUBLIC GITHUB DATA', title: 'Open-source activity', description: 'Repository totals and engagement are fetched from the public GitHub API and refreshed automatically.',
    repositories: 'Public repositories', followers: 'Followers', stars: 'Stars', forks: 'Forks', issues: 'Open issues / PRs', comments: 'Public comments authored', commentBreakdown: 'Issue comments / PR comments / inline review comments / review text / Discussion comments & replies / commit comments',
    loading: 'Loading live GitHub metrics…', unavailable: 'GitHub metrics need one successful GraphQL refresh. Configure GH_STATS_TOKEN and run the profile workflow.', updated: 'Last API refresh', profile: 'Open GitHub profile', commentNote: 'All-time public comments authored by this account across public repositories, fetched from paginated GitHub GraphQL user connections and pull-request review contributions. This is not limited to the 300-event activity feed. The snapshot refreshes twice daily.', retry: 'Refresh',
  },
  ar: {
    eyebrow: 'بيانات GitHub العامة المباشرة', title: 'نشاط المستودعات المفتوحة', description: 'يتم جلب إحصائيات المستودعات والتفاعل مباشرة من GitHub API وتحديثها تلقائيًا.',
    repositories: 'المستودعات العامة', followers: 'المتابعون', stars: 'النجوم', forks: 'التفرعات', issues: 'المشكلات وطلبات الدمج المفتوحة', comments: 'التعليقات العامة التي كتبتها', commentBreakdown: 'تعليقات Issues / PR / مراجعات داخل الملفات / نصوص مراجعات PR / تعليقات Discussions والردود / تعليقات Commits',
    loading: 'جارٍ تحميل إحصائيات GitHub…', unavailable: 'إحصائيات GitHub تحتاج إلى تشغيل GraphQL ناجح. أضف GH_STATS_TOKEN وشغّل Workflow تحديث الإحصائيات.', updated: 'آخر تحديث من API', profile: 'فتح حساب GitHub', commentNote: 'إجمالي التعليقات العامة التي كتبها الحساب عبر المستودعات العامة، باستخدام صفحات GitHub GraphQL وتعليقات ومراجعات Pull Requests، وليس آخر 300 حدث فقط. يتم تحديث البيانات مرتين يوميًا.', retry: 'تحديث',
  },
}

export default function GitHubStats({ lang }: { lang: Lang }) {
  const [data, setData] = useState<GitHubStatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const t = labels[lang === 'ar' ? 'ar' : 'en']

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const response = await fetch('/api/github-stats', { cache: 'no-store' })
      if (!response.ok) throw new Error(`GitHub API proxy returned ${response.status}`)
      const result = await response.json() as GitHubStatsData
      setData(result)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const metrics = data ? [
    { label: t.repositories, value: data.publicRepositories, icon: GitBranch },
    { label: t.followers, value: data.followers, icon: Users },
    { label: t.stars, value: data.stars, icon: Star },
    { label: t.forks, value: data.forks, icon: GitFork },
    { label: t.issues, value: data.openIssuesAndPullRequests, icon: MessageSquare },
    { label: t.comments, value: data.publicComments, icon: MessageSquare },
  ] : []

  return (
    <section className="gh-live" aria-labelledby="gh-live-title">
      <div className="gh-live-head">
        <div><p className="gh-live-eyebrow"><i />{t.eyebrow}</p><h2 id="gh-live-title">{t.title}</h2><p>{t.description}</p></div>
        <a href="https://github.com/ahmed4k4" target="_blank" rel="noreferrer">{t.profile} <ArrowUpRight size={16} /></a>
      </div>
      {loading ? <p className="gh-live-state">{t.loading}</p> : failed || !data ? <div className="gh-live-state gh-live-error"><span>{t.unavailable}</span><button onClick={() => void load()}><RefreshCw size={14} />{t.retry}</button></div> : <>
        <div className="gh-live-grid">
          {metrics.map(({ label, value, icon: Icon }) => <div className="gh-live-stat" key={label}><span><Icon size={16} /></span><b>{value === null ? '—' : value.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}</b><small>{label}</small></div>)}
        </div>
        <div className="gh-live-foot"><span>{t.updated}: {new Date(data.updatedAt).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}</span><span>{data.commentBreakdown ? `${t.commentBreakdown}: ${data.commentBreakdown.issues} / ${data.commentBreakdown.pullRequests} / ${data.commentBreakdown.pullRequestReviewComments} / ${data.commentBreakdown.pullRequestReviews} / ${data.commentBreakdown.discussionsAndReplies} / ${data.commentBreakdown.commitComments}. ` : ''}{t.commentNote}</span></div>
      </>}
    </section>
  )
}
