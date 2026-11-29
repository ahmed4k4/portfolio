import { createClient } from '@supabase/supabase-js'
import { ContentSchema, content as seed, type Content } from '../../src/core/src'

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const cloud = Boolean(URL_ && KEY)
export const sb = cloud ? createClient(URL_!, KEY!) : null
export interface MediaFile { name: string; url: string; size: number }
const ID = 'main'
const fromRow = (row: { content: unknown } | null | undefined): Content | null => { const r = ContentSchema.safeParse(row?.content); return r.success ? r.data : null }

/** Cloud: draft if present, else published, else bundled seed. Local dev: bundled content. */
export async function loadContent(): Promise<Content> {
  if (!sb) return seed
  const d = await sb.from('site_drafts').select('content').eq('site_id', ID).maybeSingle()
  const p = fromRow(d.data) ?? fromRow((await sb.from('site_published').select('content').eq('site_id', ID).maybeSingle()).data)
  return p ?? seed
}
export async function saveContent(c: Content, publish: boolean): Promise<string | null> {
  if (!sb) { try { const r = await fetch('/api/content', { method: 'POST', body: JSON.stringify(c) }); return r.ok ? null : await r.text() } catch { return 'Dev server not reachable' } }
  const row = { site_id: ID, content: c, updated_at: new Date().toISOString() }
  const a = await sb.from('site_drafts').upsert(row)
  if (a.error) return a.error.message
  if (publish) { const b = await sb.from('site_published').upsert(row); if (b.error) return b.error.message }
  return null
}
export async function listFiles(): Promise<MediaFile[]> {
  if (!sb) { try { const r = await fetch('/api/media'); return r.ok ? ((await r.json()) as MediaFile[]) : [] } catch { return [] } }
  const { data } = await sb.storage.from('media').list('uploads', { limit: 200 })
  return (data ?? []).filter((f) => f.id).map((f) => ({ name: f.name, url: sb.storage.from('media').getPublicUrl(`uploads/${f.name}`).data.publicUrl, size: Number((f.metadata as { size?: number } | null)?.size ?? 0) }))
}
export async function uploadFile(blob: Blob, name: string): Promise<string> {
  if (!sb) { const r = await fetch(`/api/upload?name=${encodeURIComponent(name)}`, { method: 'POST', body: blob }); if (!r.ok) throw new Error(await r.text()); return ((await r.json()) as { url: string }).url }
  const safe = name.replace(/[^\w.-]+/g, '_').replace(/\.{2,}/g, '.')
  const { error } = await sb.storage.from('media').upload(`uploads/${safe}`, blob, { upsert: true, contentType: blob.type || undefined })
  if (error) throw new Error(error.message)
  return sb.storage.from('media').getPublicUrl(`uploads/${safe}`).data.publicUrl
}
export async function removeFile(name: string): Promise<void> {
  if (!sb) { await fetch(`/api/media?name=${encodeURIComponent(name)}`, { method: 'DELETE' }); return }
  await sb.storage.from('media').remove([`uploads/${name}`])
}
