import raw from '../content/site.json'
import { ContentSchema, type I18n, type Lang } from './schema'
export * from './schema'

export const content = ContentSchema.parse(raw) // fail fast on invalid content
export const tr = (v: I18n, l: Lang): string => v[l] || v.en
export const dirOf = (l: Lang): 'rtl' | 'ltr' => (l === 'ar' ? 'rtl' : 'ltr')
export const themeCss = (t: { brand: string; accent: string }): string => `:root{--brand:${t.brand};--accent:${t.accent};--accent-l:color-mix(in srgb,${t.accent} 58%,#000)}`
