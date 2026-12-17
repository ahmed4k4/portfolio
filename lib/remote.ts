import { ContentSchema, type Content } from '../src/core/src'
export type PublishedMeta = { content: Content; updatedAt: Date | null }
/** Published content plus the real time it was last published (used for honest sitemap lastmod values). */
export async function fetchPublishedMeta(): Promise<PublishedMeta | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  try {
    const response = await fetch(`${url}/rest/v1/site_published?site_id=eq.main&select=content,updated_at`, { headers: { apikey: key }, next: { revalidate: 60 } })
    if (!response.ok) return null
    const rows = await response.json() as { content: unknown; updated_at?: string }[]
    const parsed = ContentSchema.safeParse(rows[0]?.content)
    if (!parsed.success) return null
    const d = rows[0]?.updated_at ? new Date(rows[0].updated_at) : null
    return { content: parsed.data, updatedAt: d && !Number.isNaN(d.getTime()) ? d : null }
  } catch { return null }
}
export async function fetchPublished(): Promise<Content | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  try {
    const response = await fetch(`${url}/rest/v1/site_published?site_id=eq.main&select=content`, { headers: { apikey: key }, next: { revalidate: 60 } })
    if (!response.ok) return null
    const rows = await response.json() as { content: unknown }[]
    const parsed = ContentSchema.safeParse(rows[0]?.content)
    return parsed.success ? parsed.data : null
  } catch { return null }
}
