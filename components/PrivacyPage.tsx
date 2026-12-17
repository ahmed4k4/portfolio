import type { Content, Lang } from '../src/core/src'
import { tr } from '../src/core/src'
import PageShell from './PageShell'
import PrivacyControls from './PrivacyControls'

const TEXT = {
  en: {
    title: 'Privacy & Cookie Policy', lead: 'This site measures how it is used, anonymously and without third-party trackers, so the portfolio can be improved. This page lists exactly what is collected.',
    h: ['What is collected', 'What is never collected', 'Cookies and browser storage', 'How long data is kept', 'Your choices and the right to deletion', 'Contact form'],
    collected: ['Page views and a few interactions: clicks on navigation, project, contact, GitHub, LinkedIn and CV buttons, how far a page is scrolled, and the time a page is actively open.', 'Where a visit came from (referring site or UTM campaign tags), the device class (desktop / mobile / tablet), operating system, browser name and the approximate country from the hosting network.', 'A random visitor ID and a random session ID. They are not derived from your device and identify no one.'],
    never: ['IP addresses, user-agent strings, precise location or any device fingerprint.', 'What you type into the contact form (only whether a message was sent), passwords, keystrokes, screen recordings.', 'Names, e-mail addresses or any other personal data in the statistics.'],
    storage: 'The site sets no cookies. Two browser-storage items are used: a random visitor ID in localStorage (a4k_vid) and a session ID in sessionStorage (a4k_sid, a4k_sact, a4k_attr, a4k_nv), plus your light/dark theme choice (theme). Statistics are first-party: nothing is sent to advertising or analytics companies.',
    retention: 'Statistics are deleted automatically after the retention period configured by the site owner (365 days by default).',
    choices: 'Statistics are switched off automatically when your browser sends Do-Not-Track or Global Privacy Control. You can also turn them off or delete the data stored for this browser here:',
    form: 'Messages sent through the contact form are e-mailed to the site owner and are not added to the statistics. To have a message deleted, e-mail the owner.',
    back: 'Contact',
  },
  ar: {
    title: 'سياسة الخصوصية والكوكيز', lead: 'يقيس هذا الموقع طريقة استخدامه بشكل مجهول ودون أدوات تتبع خارجية بهدف تحسين الموقع. توضح هذه الصفحة بدقة ما الذي يُجمع.',
    h: ['ما الذي يُجمع', 'ما الذي لا يُجمع أبدًا', 'الكوكيز وتخزين المتصفح', 'مدة الاحتفاظ بالبيانات', 'خياراتك وحقك في الحذف', 'نموذج التواصل'],
    collected: ['مشاهدات الصفحات وبعض التفاعلات: النقر على التنقل والمشاريع والتواصل وGitHub وLinkedIn وأزرار السيرة الذاتية، ومدى تمرير الصفحة، ومدة بقاء الصفحة مفتوحة وأنت نشط.', 'مصدر الزيارة (الموقع المُحيل أو وسوم UTM) ونوع الجهاز (حاسوب/جوال/لوحي) ونظام التشغيل واسم المتصفح والدولة التقريبية من شبكة الاستضافة.', 'معرّف زائر عشوائي ومعرّف جلسة عشوائي. لا يُشتقان من جهازك ولا يحددان هوية أحد.'],
    never: ['عناوين IP أو نص User-Agent أو الموقع الدقيق أو أي بصمة للجهاز.', 'ما تكتبه في نموذج التواصل (يُسجَّل فقط هل أُرسلت رسالة أم لا) أو كلمات المرور أو ضغطات المفاتيح أو تسجيل الشاشة.', 'الأسماء أو البريد الإلكتروني أو أي بيانات شخصية داخل الإحصاءات.'],
    storage: 'لا يضع الموقع أي كوكيز. يُستخدم عنصرا تخزين في المتصفح: معرّف زائر عشوائي في localStorage (a4k_vid) ومعرّف جلسة في sessionStorage (a4k_sid وa4k_sact وa4k_attr وa4k_nv)، إضافة إلى اختيارك للوضع الفاتح/الداكن (theme). الإحصاءات داخلية بالكامل ولا تُرسل إلى شركات إعلانات أو تحليلات.',
    retention: 'تُحذف الإحصاءات تلقائيًا بعد مدة الاحتفاظ التي يحددها مالك الموقع (365 يومًا افتراضيًا).',
    choices: 'تتوقف الإحصاءات تلقائيًا عندما يرسل متصفحك إشارة عدم التتبع (DNT) أو Global Privacy Control. ويمكنك أيضًا إيقافها أو حذف البيانات المخزنة لهذا المتصفح من هنا:',
    form: 'الرسائل المرسلة من نموذج التواصل تصل إلى مالك الموقع عبر البريد ولا تُضاف إلى الإحصاءات. لطلب حذف رسالة راسل المالك بالبريد.',
    back: 'تواصل',
  },
}

export default function PrivacyPage({ lang, data }: { lang: Lang; data: Content }) {
  const t = TEXT[lang]
  const list = (items: string[]) => <ul className="checklist">{items.map((x) => <li key={x}>{x}</li>)}</ul>
  return (
    <PageShell lang={lang} data={data} active="overview" otherPath="/privacy">
      <article className="page case privacy">
        <header className="case-head"><div><h1>{t.title}</h1><p className="lead">{t.lead}</p></div></header>
        <section className="case-block"><h2>{t.h[0]}</h2>{list(t.collected)}</section>
        <section className="case-block"><h2>{t.h[1]}</h2>{list(t.never)}</section>
        <section className="case-block"><h2>{t.h[2]}</h2><p>{t.storage}</p></section>
        <section className="case-block"><h2>{t.h[3]}</h2><p>{t.retention}</p></section>
        <section className="case-block"><h2>{t.h[4]}</h2><p>{t.choices}</p><PrivacyControls lang={lang} /></section>
        <section className="case-block"><h2>{t.h[5]}</h2><p>{t.form}</p><p>{data.identity.email && <a href={`mailto:${data.identity.email}`}>{data.identity.email}</a>} · {tr(data.identity.name, lang)}</p></section>
      </article>
    </PageShell>
  )
}
