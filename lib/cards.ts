import type { Lang, Project } from '../src/core/src'
import { tr } from '../src/core/src'
import type { CardProject } from '../components/ProjectCard'

const FALLBACK_ART: Record<string, string> = {
  'archai-hub': '/projects/work-archai-hub.svg', 'secure-lms': '/projects/work-lms.svg', 'archai-pos-print': '/projects/work-pos.svg', 'archai-nfc': '/projects/work-nfc.svg',
  'pc-build-ai': '/projects/work-pc-builder.svg', 'network-monitor': '/projects/work-network-monitor.svg', 'smart-home-platform': '/projects/work-smart-home.svg',
  'fire-fighting-robot': '/projects/work-fire-fighting.svg', 'interactive-robot': '/projects/work-robotics.svg', 'line-follower-robot': '/projects/work-robotics.svg', 'robotic-arm': '/projects/work-robotics.svg',
}

export const toCard = (p: Project, lang: Lang): CardProject => ({
  id: p.id, categoryId: p.categoryId, stage: p.stage, title: tr(p.title, lang), summary: tr(p.summary, lang), tags: p.tags.slice(0, 5), url: p.url,
  cover: p.gallery?.[0] || FALLBACK_ART[p.id] || '',
})

