'use client'
import { useEffect, useState } from 'react'
import { forgetMe, isOptedOut, setOptOut, trackingAllowed } from '../lib/analytics-client'

const T = {
  en: { status: 'Status', on: 'Anonymous statistics are ON for this browser.', off: 'Anonymous statistics are OFF for this browser.', dnt: 'Your browser sends Do-Not-Track / Global Privacy Control, so nothing is collected.', optOut: 'Turn statistics off', optIn: 'Turn statistics on', erase: 'Delete my data', erased: 'Done: the statistics stored for this browser were deleted and its random ID was removed.', failed: 'Could not reach the server. Please try again.' },
  ar: { status: 'الحالة', on: 'الإحصاءات المجهولة مفعّلة في هذا المتصفح.', off: 'الإحصاءات المجهولة متوقفة في هذا المتصفح.', dnt: 'متصفحك يرسل إشارة عدم التتبع (DNT/GPC) لذلك لا يتم جمع أي بيانات.', optOut: 'إيقاف الإحصاءات', optIn: 'تفعيل الإحصاءات', erase: 'احذف بياناتي', erased: 'تم: حُذفت الإحصاءات المخزنة لهذا المتصفح وأُزيل معرّفه العشوائي.', failed: 'تعذر الوصول إلى الخادم. حاول مرة أخرى.' },
}

export default function PrivacyControls({ lang }: { lang: 'en' | 'ar' }) {
  const t = T[lang]
  const [out, setOut] = useState(false), [allowed, setAllowed] = useState(true), [note, setNote] = useState('')
  useEffect(() => { setOut(isOptedOut()); setAllowed(trackingAllowed() || isOptedOut()) }, [])
  const dntOnly = !allowed && !out
  return (
    <div className="privacy-controls" role="group" aria-label={t.status}>
      <p><strong>{t.status}:</strong> {dntOnly ? t.dnt : out ? t.off : t.on}</p>
      <div className="cta-row">
        {!dntOnly && <button type="button" className="btn btn-ghost" onClick={() => { setOptOut(!out); setOut(!out); setNote('') }}>{out ? t.optIn : t.optOut}</button>}
        <button type="button" className="btn btn-ghost" onClick={async () => setNote((await forgetMe()) ? t.erased : t.failed)}>{t.erase}</button>
      </div>
      <p className="muted" role="status" aria-live="polite">{note}</p>
    </div>
  )
}
