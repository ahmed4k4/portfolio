import { ContentSchema, type Content } from '../src/core/src'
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
