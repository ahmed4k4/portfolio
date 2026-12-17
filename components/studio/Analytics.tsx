import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sb } from './backend'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>
const TZ = 'Africa/Cairo'

/* ---------- time helpers (all stored in UTC, shown in Africa/Cairo) ---------- */
const tzOffset = (ts: number) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ts)).map((x) => [x.type, x.value]))
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ts / 1000) * 1000
}
/** UTC instant of 00:00 Africa/Cairo on the given calendar day. */
export const cairoMidnight = (y: number, m: number, d: number) => {
  const guess = Date.UTC(y, m - 1, d)
  let t = guess - tzOffset(guess)
  t = guess - tzOffset(t)
  return t
}
const cairoYMD = (ts: number) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ts)).map((x) => [x.type, x.value]))
  return [+p.year, +p.month, +p.day] as const
}
const addDays = (y: number, m: number, d: number, n: number) => { const t = new Date(Date.UTC(y, m - 1, d + n)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()] as const }
const PRESETS = [['today', 'Today'], ['yesterday', 'Yesterday'], ['7d', 'Last 7 days'], ['30d', 'Last 30 days'], ['90d', 'Last 90 days'], ['12m', 'Last 12 months'], ['custom', 'Custom range']] as const
type Range = { from: Date; to: Date; prevFrom: Date; prevTo: Date; bucket: 'hour' | 'day' | 'week' | 'month' }
function makeRange(preset: string, c1: string, c2: string): Range {
  const [y, m, d] = cairoYMD(Date.now())
  let from: number, to: number
  const day = (n: number) => cairoMidnight(...addDays(y, m, d, n))
  if (preset === 'today') { from = day(0); to = day(1) }
  else if (preset === 'yesterday') { from = day(-1); to = day(0) }
  else if (preset === '7d') { from = day(-6); to = day(1) }
  else if (preset === '30d') { from = day(-29); to = day(1) }
  else if (preset === '90d') { from = day(-89); to = day(1) }
  else if (preset === '12m') { from = day(-364); to = day(1) }
  else {
    const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c1), b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(c2)
    from = a ? cairoMidnight(+a[1], +a[2], +a[3]) : day(-29)
    to = b ? cairoMidnight(...addDays(+b[1], +b[2], +b[3], 1)) : day(1)
    if (to <= from) to = from + 86_400_000
  }
  const len = to - from, days = len / 86_400_000
  return { from: new Date(from), to: new Date(to), prevFrom: new Date(from - len), prevTo: new Date(from), bucket: days <= 2.01 ? 'hour' : days <= 92 ? 'day' : days <= 400 ? 'week' : 'month' }
}

/* ---------- formatting ---------- */
const nf = new Intl.NumberFormat('en-US')
const n0 = (v: any) => nf.format(Number(v) || 0)
const dur = (ms: any) => { const s = Math.round((Number(ms) || 0) / 1000); return s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s` }
const when = (v: string) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'medium' }).format(new Date(v))
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 1000) / 10}%` : '–')
const delta = (cur: number, prev: number) => (prev === 0 ? (cur === 0 ? '0%' : 'new') : `${cur >= prev ? '+' : ''}${Math.round(((cur - prev) / prev) * 100)}%`)

/* ---------- data hook ---------- */
function useRpc<T = any>(fn: string, args: Record<string, any>, refreshMs = 0) {
  const [state, set] = useState<{ data: T | null; error: string; loading: boolean }>({ data: null, error: '', loading: true })
  const key = JSON.stringify([fn, args])
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    set((s) => ({ ...s, loading: true }))
    if (!sb) { set({ data: null, error: 'Supabase is not configured.', loading: false }); return }
    void sb.rpc(fn, args).then(({ data, error }) => { if (live) set({ data: (data as T) ?? null, error: error ? (error.message.includes('Could not find') ? 'Analytics database is not installed yet: run supabase/migrations/0013_analytics.sql in the Supabase SQL Editor.' : error.message) : '', loading: false }) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick])
  useEffect(() => { if (!refreshMs) return; const t = setInterval(() => setTick((x) => x + 1), refreshMs); return () => clearInterval(t) }, [refreshMs])
  return { ...state, reload: () => setTick((x) => x + 1) }
}

/* ---------- csv ---------- */
const csvCell = (v: any) => { let s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
function downloadCsv(name: string, cols: [string, string][], rows: Row[]) {
  const text = '﻿' + [cols.map((c) => csvCell(c[1])).join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c[0]])).join(','))].join('\r\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

/* ---------- small UI parts ---------- */
const Skeleton = () => <div className="an-skel" aria-busy="true" aria-label="Loading" />
const Err = ({ m }: { m: string }) => <div className="an-err" role="alert">{m}</div>
const Empty = ({ m = 'No data in this period yet.' }: { m?: string }) => <div className="an-empty">{m}</div>
const Panel = ({ title, hint, children, wide }: { title: string; hint?: string; children: ReactNode; wide?: boolean }) => <section className={`card an-panel${wide ? ' wide' : ''}`}><h3>{title}</h3>{hint && <p className="an-hint">{hint}</p>}{children}</section>

function Kpi({ label, value, prev, def, fmt = n0 }: { label: string; value: number; prev?: number; def: string; fmt?: (v: any) => string }) {
  return <div className="stat an-kpi" title={def}><span>{label}</span><b>{fmt(value)}</b>{prev !== undefined && <small className={value >= prev ? 'up' : 'down'}>{delta(value, prev)} vs previous period</small>}<em>{def}</em></div>
}

function Bars({ rows, label = 'name', value = 'sessions', total }: { rows: Row[]; label?: string; value?: string; total?: number }) {
  if (!rows?.length) return <Empty />
  const max = Math.max(...rows.map((r) => Number(r[value]) || 0), 1), sum = total ?? rows.reduce((a, r) => a + (Number(r[value]) || 0), 0)
  return <ul className="an-bars">{rows.map((r, i) => <li key={i} title={`${r[label]}: ${n0(r[value])}`}><span className="an-bl">{String(r[label])}</span><i style={{ inlineSize: `${(Number(r[value]) / max) * 100}%` }} /><b>{n0(r[value])}<small> {pct(Number(r[value]), sum)}</small></b></li>)}</ul>
}

function Chart({ rows, series, height = 190 }: { rows: Row[]; series: { key: string; name: string; color: string }[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  if (!rows?.length) return <Empty />
  const W = 720, P = { l: 38, r: 10, t: 10, b: 24 }, max = Math.max(1, ...rows.flatMap((r) => series.map((s) => Number(r[s.key]) || 0)))
  const x = (i: number) => P.l + (rows.length === 1 ? (W - P.l - P.r) / 2 : (i / (rows.length - 1)) * (W - P.l - P.r))
  const y = (v: number) => P.t + (1 - v / max) * (height - P.t - P.b)
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t))
  const label = (b: string) => (b.length > 10 ? `${b.slice(8, 10)}:${b.slice(11, 16)}` : b.slice(5))
  const step = Math.ceil(rows.length / 8)
  return (
    <div className="an-chart">
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={series.map((s) => s.name).join(', ') + ' over time'} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => <g key={t}><line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="grid" /><text x={P.l - 6} y={y(t) + 4} textAnchor="end">{n0(t)}</text></g>)}
        {rows.map((r, i) => i % step === 0 && <text key={i} x={x(i)} y={height - 6} textAnchor="middle">{label(String(r.bucket))}</text>)}
        {series.map((s) => <polyline key={s.key} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" points={rows.map((r, i) => `${x(i)},${y(Number(r[s.key]) || 0)}`).join(' ')} />)}
        {rows.map((r, i) => <rect key={i} x={x(i) - (W - P.l - P.r) / rows.length / 2} y={P.t} width={(W - P.l - P.r) / rows.length} height={height - P.t - P.b} fill="transparent" onMouseEnter={() => setHover(i)} />)}
        {hover !== null && <g><line x1={x(hover)} x2={x(hover)} y1={P.t} y2={height - P.b} className="cursor" />{series.map((s) => <circle key={s.key} cx={x(hover)} cy={y(Number(rows[hover][s.key]) || 0)} r="3.5" fill={s.color} />)}</g>}
      </svg>
      <div className="an-legend">{series.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.name}</span>)}{hover !== null && <b className="an-tip">{String(rows[hover].bucket).replace('T', ' ')} — {series.map((s) => `${s.name}: ${n0(rows[hover][s.key])}`).join(' · ')}</b>}</div>
    </div>
  )
}

/** Table whose search, sorting and pagination all run in the database (not in the browser). */
function PagedTable({ rpc, args, cols, sortable = [], defaultSort, search = true, csvName, extra, pageSizes = [10, 25, 50, 100], rowKey, onRow }: {
  rpc: string; args: Record<string, any>; cols: { k: string; sk?: string; label: string; render?: (r: Row) => ReactNode; num?: boolean }[]; sortable?: string[]; defaultSort?: string
  search?: boolean; csvName: string; extra?: ReactNode; pageSizes?: number[]; rowKey?: string; onRow?: (r: Row) => void
}) {
  const [q, setQ] = useState(''), [qq, setQq] = useState(''), [size, setSize] = useState(pageSizes[1] ?? 25), [page, setPage] = useState(0), [sort, setSort] = useState(defaultSort || ''), [dir, setDir] = useState<'asc' | 'desc'>('desc')
  useEffect(() => { const t = setTimeout(() => { setQq(q); setPage(0) }, 350); return () => clearTimeout(t) }, [q])
  const base = JSON.stringify(args)
  useEffect(() => { setPage(0) }, [base, size])
  const params = { ...args, ...(search ? { p_search: qq } : {}), ...(sortable.length ? { p_sort: sort, p_dir: dir } : {}), p_limit: size, p_offset: page * size }
  const { data, error, loading } = useRpc<Row>(rpc, params)
  const total = Number(data?.total) || 0, rows: Row[] = data?.rows ?? [], pages = Math.max(1, Math.ceil(total / size))
  async function exportAll() {
    if (!sb) return
    const all: Row[] = []
    for (let off = 0; off < 5000; off += 200) { const { data: d } = await sb.rpc(rpc, { ...params, p_limit: 200, p_offset: off }); const r = (d as Row)?.rows ?? []; all.push(...r); if (r.length < 200) break }
    downloadCsv(csvName, cols.map((c) => [c.k, c.label] as [string, string]), all)
  }
  const th = (c: { k: string; sk?: string; label: string; num?: boolean }) => sortable.includes(c.sk ?? c.k)
    ? <th key={c.k} className={c.num ? 'num' : ''} aria-sort={sort === (c.sk ?? c.k) ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}><button type="button" className="an-sort" onClick={() => { const key = c.sk ?? c.k; if (sort === key) setDir(dir === 'asc' ? 'desc' : 'asc'); else { setSort(key); setDir('desc') } }}>{c.label}{sort === (c.sk ?? c.k) ? (dir === 'asc' ? ' ▲' : ' ▼') : ''}</button></th>
    : <th key={c.k} className={c.num ? 'num' : ''}>{c.label}</th>
  return (
    <div className="an-table">
      <div className="row2 an-tools no-print">
        {search && <input type="search" aria-label="Search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />}
        {extra}
        <label className="an-size">Rows <select value={size} onChange={(e) => setSize(+e.target.value)}>{pageSizes.map((s) => <option key={s}>{s}</option>)}</select></label>
        <button type="button" onClick={() => void exportAll()}>Export CSV</button>
      </div>
      {error ? <Err m={error} /> : loading && !data ? <Skeleton /> : !rows.length ? <Empty /> : (
        <div className="an-scroll"><table><thead><tr>{cols.map(th)}</tr></thead><tbody>{rows.map((r, i) => <tr key={rowKey ? r[rowKey] : i} className={onRow ? 'click' : ''} onClick={onRow ? () => onRow(r) : undefined}>{cols.map((c) => <td key={c.k} className={c.num ? 'num' : ''}>{c.render ? c.render(r) : String(r[c.k] ?? '')}</td>)}</tr>)}</tbody></table></div>
      )}
      <div className="row2 an-pager no-print"><span>{total ? `${page * size + 1}–${Math.min(total, (page + 1) * size)} of ${n0(total)}` : '0 results'}</span><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page + 1} / {pages}</span><button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button></div>
    </div>
  )
}

const evTone = (n: string) => (/^cv_download_success|form_success/.test(n) ? 'ok' : /error|failed|api_failure/.test(n) ? 'bad' : /click|cv_|form/.test(n) ? 'brand' : '')
const EventPill = ({ n }: { n: string }) => <span className={`an-pill ${evTone(n)}`}>{n}</span>
const propText = (p: Row) => Object.entries(p || {}).map(([k, v]) => `${k}=${v}`).join(' · ')

/* ---------- sections ---------- */
function Overview({ r }: { r: Range }) {
  const a = { p_from: r.from.toISOString(), p_to: r.to.toISOString() }
  const cur = useRpc<Row>('analytics_overview', a), prev = useRpc<Row>('analytics_overview', { p_from: r.prevFrom.toISOString(), p_to: r.prevTo.toISOString() })
  const ts = useRpc<Row[]>('analytics_timeseries', { ...a, p_bucket: r.bucket, p_tz: TZ })
  if (cur.error) return <Err m={cur.error} />
  if (!cur.data) return <Skeleton />
  const c = cur.data, p = prev.data || {}
  const K = (label: string, key: string, def: string, fmt?: (v: any) => string) => <Kpi label={label} value={Number(c[key]) || 0} prev={prev.data ? Number(p[key]) || 0 : undefined} def={def} fmt={fmt} />
  return (
    <>
      <div className="cards an-kpis">
        {K('Visitors', 'visitors', 'Distinct random browser IDs with activity in the period (Total = Unique visitors).')}
        {K('Sessions', 'sessions', 'Visits; a new session starts after 30 minutes of inactivity.')}
        {K('Page views', 'page_views', 'Pages opened (every route change counts once).')}
        {K('New visitors', 'new_visitors', 'Browser ID created during a session in this period.')}
        {K('Returning visitors', 'returning_visitors', 'Visitors who already had an ID before the period.')}
        {K('Avg. engagement', 'avg_engagement_ms', 'Average active, visible time per session.', dur)}
        {K('Interactions', 'interactions', 'Clicks on navigation, CTAs, projects, contact, social/outbound links and CV buttons.')}
        {K('CV download clicks', 'cv_clicks', 'Button clicks (intent). Not proof of a download.')}
        {K('CV downloads (confirmed)', 'cv_downloads', 'The server delivered the file. Cannot see whether the visitor opened or saved it.')}
        {K('Contact clicks', 'contact_clicks', 'E-mail, phone and WhatsApp clicks.')}
        {K('Form submissions', 'form_success', 'Messages the server accepted and forwarded (not just clicks).')}
        {K('Project views', 'project_views', 'Case-study pages opened.')}
        {K('Outbound clicks', 'outbound_clicks', 'GitHub, LinkedIn, social and other external links.')}
        <Kpi label="Conversion rate" value={Number(c.conversion_rate) || 0} prev={prev.data ? Number(p.conversion_rate) || 0 : undefined} def="Sessions with a confirmed CV download, a contact-form success, an e-mail click or a contact click ÷ all sessions." fmt={(v) => `${v}%`} />
      </div>
      <Panel title="Traffic over time" wide><Chart rows={ts.data ?? []} series={[{ key: 'visitors', name: 'Visitors', color: '#7c5cff' }, { key: 'page_views', name: 'Page views', color: '#3ddc97' }, { key: 'cv_downloads', name: 'CV downloads', color: '#ffb020' }]} /></Panel>
      <div className="an-two">
        <Panel title="Top landing pages"><Bars rows={c.top_landing ?? []} label="path" value="sessions" /></Panel>
        <Panel title="Top exit pages"><Bars rows={c.top_exit ?? []} label="path" value="sessions" /></Panel>
      </div>
    </>
  )
}

function Visitors({ r }: { r: Range }) {
  const a = { p_from: r.from.toISOString(), p_to: r.to.toISOString() }
  const ts = useRpc<Row[]>('analytics_timeseries', { ...a, p_bucket: r.bucket, p_tz: TZ }), hr = useRpc<Row[]>('analytics_hourly', { ...a, p_tz: TZ }), ov = useRpc<Row>('analytics_overview', a)
  const [grain, setGrain] = useState<string>('')
  const wk = useRpc<Row[]>('analytics_timeseries', { ...a, p_bucket: grain || r.bucket, p_tz: TZ })
  const max = Math.max(1, ...(hr.data ?? []).map((h) => Number(h.page_views)))
  const peak = (hr.data ?? []).reduce((best: Row | null, h) => (!best || h.page_views > best.page_views ? h : best), null)
  return (
    <>
      <div className="row2 no-print"><span className="lbl">Group by</span>{['', 'hour', 'day', 'week', 'month'].map((g) => <button key={g} type="button" aria-pressed={grain === g} onClick={() => setGrain(g)}>{g || `Auto (${r.bucket})`}</button>)}</div>
      <Panel title="Visitors, sessions and page views" wide>{wk.error ? <Err m={wk.error} /> : <Chart rows={wk.data ?? ts.data ?? []} series={[{ key: 'visitors', name: 'Visitors', color: '#7c5cff' }, { key: 'sessions', name: 'Sessions', color: '#4cc3ff' }, { key: 'page_views', name: 'Page views', color: '#3ddc97' }]} />}</Panel>
      <div className="an-two">
        <Panel title="New vs returning visitors">{ov.data ? <Bars rows={[{ name: 'New', v: ov.data.new_visitors }, { name: 'Returning', v: ov.data.returning_visitors }]} value="v" /> : <Skeleton />}</Panel>
        <Panel title="Activity by hour (Cairo time)" hint={peak && peak.page_views > 0 ? `Busiest hour: ${String(peak.hour).padStart(2, '0')}:00` : undefined}>
          <div className="an-hours" role="img" aria-label="Page views per hour of day">{(hr.data ?? []).map((h) => <div key={h.hour} title={`${String(h.hour).padStart(2, '0')}:00 — ${h.page_views} page views`}><i style={{ blockSize: `${(Number(h.page_views) / max) * 100}%` }} /><span>{h.hour % 3 === 0 ? h.hour : ''}</span></div>)}</div>
        </Panel>
      </div>
    </>
  )
}

function Pages({ r }: { r: Range }) {
  const a = { p_from: r.from.toISOString(), p_to: r.to.toISOString() }
  return (
    <Panel title="Page performance" hint="Search, sort and paging are done by the database. Click a column title to sort." wide>
      <PagedTable rpc="analytics_pages" args={a} csvName="pages" defaultSort="views" sortable={['views', 'visitors', 'sessions', 'engagement', 'scroll', 'clicks', 'entrances', 'exits', 'exit_rate', 'cv']}
        cols={[{ k: 'path', label: 'Page' }, { k: 'views', label: 'Views', num: true }, { k: 'visitors', label: 'Visitors', num: true }, { k: 'sessions', label: 'Sessions', num: true }, { k: 'avg_engagement_ms', sk: 'engagement', label: 'Avg. time', num: true, render: (x) => dur(x.avg_engagement_ms) },
          { k: 'avg_scroll', sk: 'scroll', label: 'Avg. max scroll %', num: true }, { k: 'clicks', label: 'Clicks', num: true }, { k: 'cta', label: 'CTA', num: true }, { k: 'outbound', label: 'Outbound', num: true }, { k: 'cv_downloads', sk: 'cv', label: 'CV downloads', num: true }, { k: 'conversions', label: 'Conversions', num: true },
          { k: 'entrances', label: 'Entrances', num: true }, { k: 'exits', label: 'Exits', num: true }, { k: 'exit_rate', label: 'Exit rate %', num: true }]} />
    </Panel>
  )
}

function Sources({ r }: { r: Range }) {
  const a = { p_from: r.from.toISOString(), p_to: r.to.toISOString() }
  const s = useRpc<Row>('analytics_sources', { ...a, p_search: '', p_limit: 1, p_offset: 0 })
  return (
    <>
      <Panel title="Channels" hint="Google Organic, Direct, LinkedIn, GitHub, social, referrals and campaigns (UTM)."><Bars rows={(s.data?.channels ?? []).map((c: Row) => ({ name: c.channel, sessions: c.sessions }))} /></Panel>
      <Panel title="Sources in detail" wide><PagedTable rpc="analytics_sources" args={a} csvName="sources" pageSizes={[10, 25, 50]}
        cols={[{ k: 'channel', label: 'Channel' }, { k: 'referrer_host', label: 'Referring host' }, { k: 'utm_source', label: 'UTM source' }, { k: 'utm_medium', label: 'UTM medium' }, { k: 'utm_campaign', label: 'UTM campaign' }, { k: 'sessions', label: 'Sessions', num: true }, { k: 'visitors', label: 'Visitors', num: true }, { k: 'page_views', label: 'Views', num: true }, { k: 'cv_downloads', label: 'CV', num: true }, { k: 'conversions', label: 'Converted sessions', num: true }]} /></Panel>
    </>
  )
}

function Events({ r }: { r: Range }) {
  const [name, setName] = useState('')
  const names = ['page_view', 'session_start', 'project_view', 'project_click', 'nav_click', 'cta_click', 'language_switch', 'contact_click', 'email_click', 'linkedin_click', 'github_click', 'social_click', 'outbound_click', 'cv_download_click', 'cv_download_success', 'cv_download_failed', 'scroll_depth', 'engagement', 'section_view', 'contact_form_submit', 'contact_form_success', 'contact_form_error', 'js_error', 'api_failure']
  return (
    <Panel title="Events & clicks" hint="Every recorded event, newest first." wide>
      <PagedTable rpc="analytics_events_list" args={{ p_from: r.from.toISOString(), p_to: r.to.toISOString(), p_name: name }} csvName="events"
        extra={<select aria-label="Event type" value={name} onChange={(e) => setName(e.target.value)}><option value="">All events</option>{names.map((n) => <option key={n}>{n}</option>)}</select>}
        cols={[{ k: 'at', label: 'Time (Cairo)', render: (x) => when(x.at) }, { k: 'name', label: 'Event', render: (x) => <EventPill n={x.name} /> }, { k: 'path', label: 'Page' }, { k: 'props', label: 'Details', render: (x) => propText(x.props) || (x.scroll_pct ? `${x.scroll_pct}%` : x.engagement_ms ? dur(x.engagement_ms) : '') }, { k: 'session', label: 'Session' }, { k: 'channel', label: 'Source' }, { k: 'device', label: 'Device' }, { k: 'country', label: 'Country' }]} />
    </Panel>
  )
}

function CvReport({ r }: { r: Range }) {
  const a = { p_from: r.from.toISOString(), p_to: r.to.toISOString() }
  const cur = useRpc<Row>('analytics_cv', { ...a, p_bucket: r.bucket, p_tz: TZ, p_limit: 1, p_offset: 0 }), prev = useRpc<Row>('analytics_cv', { p_from: r.prevFrom.toISOString(), p_to: r.prevTo.toISOString(), p_bucket: 'day', p_tz: TZ, p_limit: 1, p_offset: 0 })
  if (cur.error) return <Err m={cur.error} />
  if (!cur.data) return <Skeleton />
  const c = cur.data
  const label = (x: Row) => `${x.variant} · ${x.format}`
  return (
    <>
      <div className="cards an-kpis">
        <Kpi label="Download clicks" value={Number(c.clicks)} prev={prev.data ? Number(prev.data.clicks) : undefined} def="Visitors who pressed a CV button." />
        <Kpi label="Confirmed downloads" value={Number(c.downloads)} prev={prev.data ? Number(prev.data.downloads) : undefined} def="Server delivered the file (also counts direct /cv/… links)." />
        <Kpi label="Failed" value={Number(c.failed)} def="File missing or unreadable on the server." />
        <Kpi label="Click → download" value={Number(c.clicks) ? Math.round((Number(c.downloads) / Number(c.clicks)) * 1000) / 10 : 0} def="Confirmed downloads ÷ clicks (can exceed 100% with direct links)." fmt={(v) => `${v}%`} />
      </div>
      <Panel title="Downloads over time (per day / week / month by range)" wide><Chart rows={c.series ?? []} series={[{ key: 'clicks', name: 'Clicks', color: '#4cc3ff' }, { key: 'downloads', name: 'Confirmed downloads', color: '#3ddc97' }]} /></Panel>
      <div className="an-two">
        <Panel title="By file"><Bars rows={(c.by_file ?? []).map((x: Row) => ({ name: label(x), downloads: x.downloads }))} value="downloads" /></Panel>
        <Panel title="By page language"><Bars rows={c.by_locale ?? []} value="downloads" /></Panel>
        <Panel title="By source page"><Bars rows={c.by_page ?? []} value="downloads" /></Panel>
        <Panel title="By traffic source"><Bars rows={c.by_channel ?? []} value="downloads" /></Panel>
        <Panel title="By device"><Bars rows={c.by_device ?? []} value="downloads" /></Panel>
      </div>
      <Panel title="Download log" wide><PagedTable rpc="analytics_cv" args={{ ...a, p_bucket: r.bucket, p_tz: TZ }} search={false} csvName="cv-downloads"
        cols={[{ k: 'at', label: 'Time (Cairo)', render: (x) => when(x.at) }, { k: 'name', label: 'Type', render: (x) => <EventPill n={x.name} /> }, { k: 'file', label: 'File' }, { k: 'variant', label: 'Version' }, { k: 'format', label: 'Format' }, { k: 'path', label: 'Source page' }, { k: 'locale', label: 'Lang' }, { k: 'channel', label: 'Source' }, { k: 'device', label: 'Device' }, { k: 'country', label: 'Country' }]} /></Panel>
    </>
  )
}

function Devices({ r }: { r: Range }) {
  const d = useRpc<Row>('analytics_devices', { p_from: r.from.toISOString(), p_to: r.to.toISOString() })
  if (d.error) return <Err m={d.error} />
  if (!d.data) return <Skeleton />
  return (
    <div className="an-two">
      <Panel title="Device type"><Bars rows={d.data.device} /></Panel><Panel title="Operating system"><Bars rows={d.data.os} /></Panel>
      <Panel title="Browser"><Bars rows={d.data.browser} /></Panel><Panel title="Page language"><Bars rows={d.data.locale} value="views" /></Panel>
      <Panel title="Country (approximate)" hint="From the hosting network's country header. No IP address, GPS or city is stored."><Bars rows={d.data.country} /></Panel>
      <Panel title="Region (where provided)"><Bars rows={d.data.region} /></Panel>
    </div>
  )
}

function Journeys({ r }: { r: Range }) {
  const [filter, setFilter] = useState('all'), [open, setOpen] = useState<Row | null>(null)
  const j = useRpc<Row[]>('analytics_journey', { p_session: open?.session_full ?? '' })
  const flag = (v: boolean, t: string) => v ? <span className="an-pill ok">{t}</span> : <span className="an-dim">–</span>
  return (
    <>
      <Panel title="Anonymous visitor journeys" hint="Random session IDs only; no names or personal data. Click a row to see the path." wide>
        <PagedTable rpc="analytics_journeys" args={{ p_from: r.from.toISOString(), p_to: r.to.toISOString(), p_filter: filter }} search={false} csvName="journeys" rowKey="session_full" onRow={setOpen}
          extra={<select aria-label="Filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All sessions</option><option value="cv">Touched the CV</option><option value="project">Engaged with a project</option><option value="contact">Reached contact</option></select>}
          cols={[{ k: 'started_at', label: 'Started (Cairo)', render: (x) => when(x.started_at) }, { k: 'session', label: 'Session' }, { k: 'entry_page', label: 'Entry page' }, { k: 'pages', label: 'Pages', num: true }, { k: 'events', label: 'Events', num: true },
            { k: 'channel', label: 'Source' }, { k: 'device', label: 'Device' }, { k: 'country', label: 'Country' }, { k: 'cv', label: 'CV', render: (x) => flag(x.cv, 'CV') }, { k: 'project', label: 'Project', render: (x) => flag(x.project, 'Project') }, { k: 'contact', label: 'Contact', render: (x) => flag(x.contact, 'Contact') }]} />
      </Panel>
      {open && <Panel title={`Session ${open.session}`} wide>
        <button type="button" className="no-print" onClick={() => setOpen(null)}>Close</button>
        {j.loading ? <Skeleton /> : <ol className="an-timeline">{(j.data ?? []).map((e, i) => <li key={i}><time>{new Intl.DateTimeFormat('en-GB', { timeZone: TZ, timeStyle: 'medium' }).format(new Date(e.at))}</time><EventPill n={e.name} /><span>{e.path}</span><small>{propText(e.props) || (e.scroll_pct ? `${e.scroll_pct}%` : e.engagement_ms ? dur(e.engagement_ms) : '')}</small></li>)}</ol>}
      </Panel>}
    </>
  )
}

function Funnels({ r }: { r: Range }) {
  const f = useRpc<Row[]>('analytics_funnels', { p_from: r.from.toISOString(), p_to: r.to.toISOString() })
  if (f.error) return <Err m={f.error} />
  if (!f.data) return <Skeleton />
  const titles: Record<string, string> = { contact: 'Homepage → Project → Contact → Message sent', cv: 'Page visit → CV click → Confirmed download', project: 'Homepage → Project → External project link' }
  return <>{f.data.map((fn) => {
    const counts: number[] = fn.counts, top = Math.max(1, counts[0])
    return <Panel key={fn.id} title={titles[fn.id] ?? fn.id} hint="Sequential: each step must happen after the previous one in the same session." wide>
      <ol className="an-funnel">{fn.labels.map((l: string, i: number) => <li key={l}><span>{l}</span><i style={{ inlineSize: `${(counts[i] / top) * 100}%` }} /><b>{n0(counts[i])}{i > 0 && <small> {pct(counts[i], counts[i - 1])} of previous</small>}</b></li>)}</ol>
    </Panel>
  })}</>
}

function Realtime() {
  const rt = useRpc<Row>('analytics_realtime', { p_minutes: 5 }, 15_000)
  if (rt.error) return <Err m={rt.error} />
  if (!rt.data) return <Skeleton />
  const d = rt.data
  return (
    <>
      <div className="cards an-kpis"><Kpi label="Active sessions" value={Number(d.active_sessions)} def={`Sessions with an event in the last ${d.window_minutes} minutes. Refreshes every 15 s.`} /></div>
      <div className="an-two">
        <Panel title="Active pages"><Bars rows={d.active_pages} label="path" /></Panel>
        <Panel title="Current sources"><Bars rows={d.sources} /></Panel>
        <Panel title="Latest events"><ul className="an-feed">{(d.latest ?? []).map((e: Row, i: number) => <li key={i}><time>{when(e.at)}</time><EventPill n={e.name} /><span>{e.path}</span></li>)}{!d.latest?.length && <Empty />}</ul></Panel>
        <Panel title="Latest CV activity"><ul className="an-feed">{(d.latest_cv ?? []).map((e: Row, i: number) => <li key={i}><time>{when(e.at)}</time><EventPill n={e.name} /><span>{e.file || e.path}</span></li>)}{!d.latest_cv?.length && <Empty />}</ul></Panel>
      </div>
    </>
  )
}

function Errors({ r }: { r: Range }) {
  const e = useRpc<Row>('analytics_errors', { p_from: r.from.toISOString(), p_to: r.to.toISOString() })
  if (e.error) return <Err m={e.error} />
  if (!e.data) return <Skeleton />
  return (
    <div className="an-two">
      <Panel title="Error counts" hint="JavaScript errors, API failures, failed CV downloads, contact-form failures. No stack traces or personal data."><Bars rows={(e.data.counts ?? []).map((c: Row) => ({ name: c.name, sessions: c.events }))} /></Panel>
      <Panel title="Most frequent"><ul className="an-feed">{(e.data.top ?? []).map((t: Row, i: number) => <li key={i}><EventPill n={t.name} /><span>{t.path} — {t.detail}</span><b>{t.events}×</b></li>)}{!e.data.top?.length && <Empty m="No errors recorded in this period." />}</ul></Panel>
    </div>
  )
}

function Reports({ r }: { r: Range }) {
  const [busy, setBusy] = useState('')
  const a = { p_from: r.from.toISOString(), p_to: r.to.toISOString() }
  async function run(label: string, fn: string, args: Record<string, any>, cols: [string, string][], pick: (d: any) => Row[]) {
    if (!sb) return
    setBusy(label)
    let rows: Row[] = []
    if (args.p_limit) { for (let off = 0; off < 5000; off += 200) { const { data } = await sb.rpc(fn, { ...args, p_limit: 200, p_offset: off }); const x = pick(data); rows = rows.concat(x); if (x.length < 200) break } }
    else { const { data } = await sb.rpc(fn, args); rows = pick(data) }
    downloadCsv(label, cols, rows); setBusy('')
  }
  const B = (label: string, onClick: () => void) => <button type="button" disabled={!!busy} onClick={onClick}>{busy === label ? 'Preparing…' : `Download ${label}.csv`}</button>
  return (
    <Panel title="Reports & export" hint="Exports run through the same admin-only database functions as the dashboard, so only signed-in administrators can create them." wide>
      <div className="row2">
        {B('daily-analytics', () => void run('daily-analytics', 'analytics_timeseries', { ...a, p_bucket: r.bucket === 'hour' ? 'hour' : 'day', p_tz: TZ }, [['bucket', 'Period (Cairo)'], ['visitors', 'Visitors'], ['sessions', 'Sessions'], ['page_views', 'Page views'], ['cv_downloads', 'CV downloads'], ['contacts', 'Contact actions']], (d) => d ?? []))}
        {B('page-performance', () => void run('page-performance', 'analytics_pages', { ...a, p_search: '', p_sort: 'views', p_dir: 'desc', p_limit: 200 }, [['path', 'Page'], ['views', 'Views'], ['visitors', 'Visitors'], ['sessions', 'Sessions'], ['avg_engagement_ms', 'Avg engagement ms'], ['avg_scroll', 'Avg max scroll %'], ['clicks', 'Clicks'], ['outbound', 'Outbound'], ['cv_downloads', 'CV downloads'], ['entrances', 'Entrances'], ['exits', 'Exits']], (d) => d?.rows ?? []))}
        {B('cv-downloads', () => void run('cv-downloads', 'analytics_cv', { ...a, p_bucket: 'day', p_tz: TZ, p_limit: 200 }, [['at', 'Time (UTC)'], ['name', 'Type'], ['file', 'File'], ['variant', 'Version'], ['format', 'Format'], ['path', 'Source page'], ['locale', 'Lang'], ['channel', 'Source'], ['device', 'Device'], ['country', 'Country']], (d) => d?.rows ?? []))}
        {B('events', () => void run('events', 'analytics_events_list', { ...a, p_name: '', p_search: '', p_limit: 200 }, [['at', 'Time (UTC)'], ['name', 'Event'], ['path', 'Page'], ['props', 'Details'], ['session', 'Session'], ['channel', 'Source'], ['device', 'Device'], ['country', 'Country']], (d) => d?.rows ?? []))}
        {B('sources', () => void run('sources', 'analytics_sources', { ...a, p_search: '', p_limit: 200 }, [['channel', 'Channel'], ['referrer_host', 'Referrer'], ['utm_source', 'UTM source'], ['utm_medium', 'UTM medium'], ['utm_campaign', 'UTM campaign'], ['sessions', 'Sessions'], ['visitors', 'Visitors'], ['page_views', 'Views'], ['conversions', 'Converted sessions']], (d) => d?.rows ?? []))}
        <button type="button" className="primary" onClick={() => window.print()}>Print / save as PDF (A4)</button>
      </div>
      <p className="an-hint">CSV cells that start with = + - @ are prefixed with an apostrophe so spreadsheets never run them as formulas. Times in CSV are UTC; the dashboard shows Africa/Cairo.</p>
    </Panel>
  )
}

function Settings() {
  const s = useRpc<Row>('analytics_get_settings', {})
  const [form, setForm] = useState<{ enabled: boolean; retention: number } | null>(null), [msg, setMsg] = useState(''), [days, setDays] = useState(365)
  useEffect(() => { if (s.data) setForm({ enabled: !!s.data.enabled, retention: Number(s.data.retention_days) }) }, [s.data])
  if (s.error) return <Err m={s.error} />
  if (!s.data || !form || !sb) return <Skeleton />
  const save = async () => { const { error } = await sb!.rpc('analytics_set_settings', { p_enabled: form.enabled, p_respect_dnt: true, p_retention_days: form.retention }); setMsg(error ? error.message : 'Saved.'); s.reload() }
  const purge = async () => { if (!confirm(`Permanently delete all analytics events older than ${days} days?`)) return; const { data, error } = await sb!.rpc('analytics_purge', { p_days: days }); setMsg(error ? error.message : `Deleted ${n0(data)} events.`); s.reload() }
  return (
    <>
      <Panel title="Analytics settings" hint="Collection can be paused at any time. Existing data is kept until retention removes it.">
        <label className="switch"><input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /><span className="lbl">Collect analytics</span></label>
        <label className="field"><span className="lbl">Retention (days, 30–1825)</span><input type="number" min={30} max={1825} value={form.retention} onChange={(e) => setForm({ ...form, retention: +e.target.value })} /></label>
        <div className="row2"><button type="button" className="primary" onClick={() => void save()}>Save settings</button><span role="status">{msg}</span></div>
        <p className="an-hint">Stored: {n0(s.data.events)} events{s.data.oldest ? ` since ${when(s.data.oldest)}` : ''}. Automatic deletion needs the optional pg_cron schedule from migration 0013 (or use the purge button below).</p>
      </Panel>
      <Panel title="Privacy settings" hint="Fixed by design; shown here so they can be audited.">
        <ul className="checklist an-privacy"><li>Do-Not-Track and Global Privacy Control are always honoured (browser and server).</li><li>No IP address, user-agent string, fingerprint, GPS, cookie, keystroke or form content is stored.</li><li>Country comes from the hosting network header only.</li><li>Visitors can opt out and erase their own data at /en/privacy and /ar/privacy.</li><li>Bots and crawlers are dropped before storage.</li></ul>
      </Panel>
      <Panel title="Manual purge"><div className="row2"><label>Delete events older than <input type="number" min={1} value={days} onChange={(e) => setDays(+e.target.value)} style={{ inlineSize: '6rem' }} /> days</label><button type="button" className="danger" onClick={() => void purge()}>Purge</button></div></Panel>
    </>
  )
}

/* ---------- shell ---------- */
const TABS: [string, string][] = [['overview', 'Overview'], ['visitors', 'Visitors & Sessions'], ['pages', 'Page Performance'], ['sources', 'Traffic Sources'], ['events', 'Events & Clicks'], ['cv', 'CV Downloads'], ['devices', 'Devices & Geography'], ['journeys', 'Visitor Journeys'], ['funnels', 'Funnels'], ['realtime', 'Real-time'], ['errors', 'Errors'], ['reports', 'Reports & Export'], ['settings', 'Settings & Privacy']]

export default function Analytics() {
  const [tab, setTab] = useState('overview'), [preset, setPreset] = useState('7d'), [c1, setC1] = useState(''), [c2, setC2] = useState(''), [rtl, setRtl] = useState(false)
  const range = useMemo(() => makeRange(preset, c1, c2), [preset, c1, c2])
  const R = useCallback(() => {
    switch (tab) {
      case 'visitors': return <Visitors r={range} />
      case 'pages': return <Pages r={range} />
      case 'sources': return <Sources r={range} />
      case 'events': return <Events r={range} />
      case 'cv': return <CvReport r={range} />
      case 'devices': return <Devices r={range} />
      case 'journeys': return <Journeys r={range} />
      case 'funnels': return <Funnels r={range} />
      case 'realtime': return <Realtime />
      case 'errors': return <Errors r={range} />
      case 'reports': return <Reports r={range} />
      case 'settings': return <Settings />
      default: return <Overview r={range} />
    }
  }, [tab, range])
  const label = PRESETS.find((p) => p[0] === preset)?.[1]
  return (
    <div className="an" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="an-print-head"><h2>Ahmed4k4 — Analytics report</h2><p>{TABS.find((t) => t[0] === tab)?.[1]} · {label} · generated {when(new Date().toISOString())} (Africa/Cairo)</p></div>
      <nav className="an-tabs no-print" aria-label="Analytics sections">{TABS.map(([id, l]) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} aria-pressed={tab === id} onClick={() => setTab(id)}>{l}</button>)}</nav>
      {tab !== 'realtime' && tab !== 'settings' && (
        <div className="row2 an-range no-print">
          <label className="lbl">Period <select value={preset} onChange={(e) => setPreset(e.target.value)}>{PRESETS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select></label>
          {preset === 'custom' && <><label className="lbl">From <input type="date" value={c1} onChange={(e) => setC1(e.target.value)} /></label><label className="lbl">To <input type="date" value={c2} onChange={(e) => setC2(e.target.value)} /></label></>}
          <span className="an-hint">{new Intl.DateTimeFormat('en-GB', { timeZone: TZ, dateStyle: 'medium' }).format(range.from)} → {new Intl.DateTimeFormat('en-GB', { timeZone: TZ, dateStyle: 'medium' }).format(new Date(range.to.getTime() - 1))} · Africa/Cairo · compared with the previous equal period</span>
          <button type="button" className="no-print" aria-pressed={rtl} onClick={() => setRtl(!rtl)} title="Switch layout direction">{rtl ? 'RTL' : 'LTR'}</button>
        </div>
      )}
      <div className="an-body">{R()}</div>
    </div>
  )
}
