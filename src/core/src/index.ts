import raw from '../content/site.json'
import { ContentSchema, type I18n, type Lang } from './schema'
export * from './schema'
export const content = ContentSchema.parse(raw)
export const tr = (v: I18n, l: Lang): string => v[l] || v.en
export const dirOf = (l: Lang): 'rtl' | 'ltr' => l === 'ar' ? 'rtl' : 'ltr'
const rgbOf = (hex: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex); return m ? [0, 2, 4].map((o) => parseInt(m[1].slice(o, o + 2), 16)).join(',') : '54,201,242' }
export const themeCss = (t: { brand: string; accent: string; bg: string; surface: string; text: string }): string => `:root{--brand:${t.brand};--accent:${t.accent};--c-bg:${t.bg};--c-surface:${t.surface};--c-text:${t.text};--fx-rgb:${rgbOf(t.brand)}}`
