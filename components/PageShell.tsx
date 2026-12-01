import type { ReactNode } from 'react'
import type { Content, Lang } from '../src/core/src'
import { themeCss, tr } from '../src/core/src'
import SiteHeader, { type NavView } from './SiteHeader'
import SiteFooter from './SiteFooter'
import { RevealOnScroll, ScrollFX, PerfGuard, LangSync } from './Motion'
import { socialLinks } from './SocialLinks'
import Deco3D from './Deco3D'
import { BackgroundFX, PointerEffects } from './Interactive'

/** The one layout every route uses: theme tokens, sticky header, main column and footer. */
export default function PageShell({ lang, data, active, otherPath = '', children }: {
  lang: Lang; data: Content; active: NavView; otherPath?: string; children: ReactNode
}) {
  return (
    <div className="shell" id="top">
      <style>{themeCss(data.theme)}</style>
      <a className="skip-link" href="#main">{lang === 'ar' ? 'تخطي إلى المحتوى' : 'Skip to content'}</a>
      <SiteHeader lang={lang} nickname={tr(data.identity.nickname, lang)} name={tr(data.identity.name, lang)} photo={data.identity.photo || '/uploads/profile.webp'} active={active} otherPath={otherPath} social={socialLinks(data.links.filter((l) => l.group === 'personal'))} />
      <div className="progress" aria-hidden="true" />
      <RevealOnScroll />
      <BackgroundFX />
      <PointerEffects />
      <ScrollFX />
      <LangSync lang={lang} />
      <PerfGuard />
      <div className="fx-back" aria-hidden="true"><i /><i /><i /><i />{Array.from({ length: 14 }, (_, n) => <u key={n} />)}</div>
      <Deco3D />
      <main className="main" id="main">{children}</main>
      <SiteFooter lang={lang} data={data} />
    </div>
  )
}
