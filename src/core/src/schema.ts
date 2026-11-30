import { z } from 'zod'
const i18n = z.object({ en: z.string(), ar: z.string() })
const id = z.string().min(1)
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be #RRGGBB')
export const ContentSchema = z.object({
  identity: z.object({ nickname: i18n.default({ en: '', ar: '' }), name: i18n, role: i18n, tagline: i18n, bio: i18n, photo: z.string(), email: z.string(), cv: z.string(), handle: z.string().default('') }),
  theme: z.object({ brand: color, accent: color, bg: color.default('#07111D'), surface: color.default('#0D1B2C'), text: color.default('#EDF6FF'), font: z.enum(['sans', 'serif', 'mono']), motion: z.enum(['full', 'reduced']), blueprint: z.boolean(), mode: z.enum(['system', 'dark', 'light']) }),
  seo: z.object({ title: i18n, description: i18n, keywords: i18n.default({ en: '', ar: '' }), siteUrl: z.string().default(''), ogImage: z.string().default('/og.png'), googleVerification: z.string().default(''), bingVerification: z.string().default('') }),
  nav: z.array(z.object({ id, label: i18n, visible: z.boolean() })),
  links: z.array(z.object({ label: z.string(), url: z.string(), group: z.enum(['personal', 'archai']) })),
  skills: z.array(z.object({ id, group: z.string(), name: z.string(), level: i18n })),
  experience: z.array(z.object({ id, role: i18n, company: z.string(), period: i18n, summary: i18n })),
  education: z.array(z.object({ id, title: i18n, place: i18n, period: i18n })),
  services: z.array(z.object({ id, title: i18n, summary: i18n })),
  achievements: z.array(z.object({ id, title: i18n })),
  categories: z.array(z.object({ id, name: i18n })),
  projects: z.array(z.object({
    id, categoryId: id, status: z.enum(['draft', 'published']), stage: z.enum(['built', 'prototype', 'in-development']).default('built'), title: i18n, summary: i18n, tags: z.array(z.string()), url: z.string(),
    caseStudy: z.object({ problem: i18n, solution: i18n, role: i18n, architecture: i18n, result: i18n }),
    gallery: z.array(z.string()).default([]),
  })),
  cvFiles: z.object({ fullPdf: z.string().default('/cv/Ahmed-Adel-Fekry-Abdelkader-CV.pdf'), fullDocx: z.string().default('/cv/Ahmed-Adel-Fekry-Abdelkader-CV.docx'), webPdf: z.string().default('/cv/Ahmed-Adel-Web-Developer-CV.pdf'), webDocx: z.string().default('/cv/Ahmed-Adel-Web-Developer-CV.docx'), embeddedPdf: z.string().default('/cv/Ahmed-Adel-Embedded-Systems-CV.pdf'), embeddedDocx: z.string().default('/cv/Ahmed-Adel-Embedded-Systems-CV.docx') }).default({}),
  roadmap: z.array(z.object({ id, title: i18n, summary: i18n, level: i18n, stack: i18n, focus: i18n, deliverables: i18n })).default([]),
})
export type Content = z.infer<typeof ContentSchema>
export type Project = Content['projects'][number]
export type I18n = z.infer<typeof i18n>
export type Lang = keyof I18n
