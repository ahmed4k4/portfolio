import raw from '../content/site.json'
import { ContentSchema, type I18n, type Lang } from './schema'
export * from './schema'
export const content = ContentSchema.parse(raw)
export const tr = (v: I18n, l: Lang): string => v[l] || v.en
export const dirOf = (l: Lang): 'rtl' | 'ltr' => l === 'ar' ? 'rtl' : 'ltr'
export const themeCss = (t: { brand: string; accent: string; bg: string; surface: string; text: string }): string => `:root{--brand:${t.brand};--accent:${t.accent};--c-bg:${t.bg};--c-surface:${t.surface};--c-text:${t.text}}`
