import Link from 'next/link'
import { content, tr } from '../src/core/src'
import PageShell from '../components/PageShell'

export default function NotFound() {
  return (
    <PageShell lang="en" data={content} active="overview">
      <div className="page not-found">
        <h1>Page not found</h1>
        <p className="lead">This page does not exist or was moved. · هذه الصفحة غير موجودة أو تم نقلها.</p>
        <div className="cta-row">
          <Link className="btn btn-primary" href="/en">Go to overview</Link>
          <Link className="btn btn-ghost" href="/ar">العودة للرئيسية</Link>
        </div>
        <p className="muted">{tr(content.identity.name, 'en')}</p>
      </div>
    </PageShell>
  )
}
