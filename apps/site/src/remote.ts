import { ContentSchema, type Content } from '@portfolio/core'

/** Reads the published content straight from Supabase (public RLS policy). Returns null when unconfigured/unreachable. */
export async function fetchPublished(): Promise<Content | null> {
  const url = import.meta.env.NEXT_PUBLIC_SUPABASE_URL, key = import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null
  try {
    const r = await fetch(`${url}/rest/v1/site_published?site_id=eq.main&select=content`, { headers: { apikey: key } })
    if (!r.ok) return null
    const rows = (await r.json()) as { content: unknown }[]
    const p = ContentSchema.safeParse(rows[0]?.content)
    return p.success ? p.data : null
  } catch { return null }
}
