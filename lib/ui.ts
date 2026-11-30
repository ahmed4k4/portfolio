import type { Lang } from '../src/core/src'

export const UI = {
  en: {
    nav: { overview: 'Overview', web: 'Web', embedded: 'Embedded & IoT', ai: 'AI & Automation', projects: 'Projects', cv: 'CV', contact: 'Contact' },
    brandTag: 'Software × Hardware', primaryNav: 'Primary navigation', openMenu: 'Open menu', closeMenu: 'Close menu', toLight: 'Switch to light theme', toDark: 'Switch to dark theme',
    switchLang: 'التبديل إلى العربية', langShort: 'عربي', stages: { built: 'Built', prototype: 'Prototype', 'in-development': 'In development' } as Record<string, string>,
    viewCase: 'View case study', source: 'Source code', visit: 'Visit project', back: 'Back to projects', stack: 'Stack',
    problem: 'Problem', solution: 'Solution', role: 'My role', architecture: 'Architecture', result: 'Result',
    gallery: ['Project visual', 'Architecture overview', 'Workflow map'], all: 'All', empty: 'No projects here yet.',
    downloadCv: 'Download CV', allCv: 'All CV versions', email: 'Email me', github: 'GitHub profile', whatsapp: 'WhatsApp', topOfPage: 'Back to top',
    gh: {
      title: 'Live from GitHub', lead: 'Numbers below come straight from the GitHub API and refresh automatically.',
      repos: 'Public repositories', stars: 'Stars', forks: 'Forks', followers: 'Followers', prs: 'Pull requests opened', issues: 'Issues opened', commits: 'Commits (last year)', commitsAll: 'Public commits',
      commentsAll: 'Public comments', commentsThreads: 'Issues & PRs commented on', commentsRecent: 'Recent public comments', languages: 'Main languages', latest: 'Latest repositories', updated: 'Updated', open: 'Open GitHub profile',
      loading: 'Loading GitHub data…', failed: 'GitHub data is temporarily unavailable.', retry: 'Try again',
      scopeAll: 'All-time comments on issues, pull requests, discussions and commits.', scopeThreads: 'Public issues and pull requests this account has commented on (all time). 0 means no public comment has been written yet.', scopeRecent: 'Only recent activity is available from the public feed right now.', scopeNone: 'Comment totals are not available yet.', publicOnly: 'Only public activity is counted. Private repositories are never included.',
      sourceLive: 'Live API', sourceSnapshot: 'Profile workflow', sourcePublic: 'Public API', sourceLast: 'Last confirmed numbers',
    },
    footer: { rights: 'All rights reserved', location: 'Cairo, Egypt', personal: 'Ahmed Adel', company: 'Archai Solutions', companyRole: 'Founder & CEO · company channels' },
    notFound: { title: 'Page not found', text: 'This page does not exist or was moved.', home: 'Go to overview' },
  },
  ar: {
    nav: { overview: 'الرئيسية', web: 'الويب', embedded: 'Embedded وIoT', ai: 'الذكاء الاصطناعي', projects: 'المشاريع', cv: 'السيرة الذاتية', contact: 'تواصل' },
    brandTag: 'برمجيات × هاردوير', primaryNav: 'التنقل الرئيسي', openMenu: 'فتح القائمة', closeMenu: 'إغلاق القائمة', toLight: 'التبديل إلى الوضع الفاتح', toDark: 'التبديل إلى الوضع الداكن',
    switchLang: 'Switch to English', langShort: 'EN', stages: { built: 'منفذ', prototype: 'نموذج أولي', 'in-development': 'قيد التطوير' } as Record<string, string>,
    viewCase: 'عرض دراسة الحالة', source: 'الكود المصدري', visit: 'زيارة المشروع', back: 'العودة للمشاريع', stack: 'التقنيات',
    problem: 'المشكلة', solution: 'الحل', role: 'دوري', architecture: 'المعمارية', result: 'النتيجة',
    gallery: ['تصور المشروع', 'المعمارية التقنية', 'تدفق العمل'], all: 'الكل', empty: 'لا توجد مشاريع هنا بعد.',
    downloadCv: 'تحميل السيرة الذاتية', allCv: 'كل نسخ السيرة الذاتية', email: 'راسلني', github: 'حساب GitHub', whatsapp: 'واتساب', topOfPage: 'العودة للأعلى',
    gh: {
      title: 'مباشر من GitHub', lead: 'الأرقام هنا تُجلب مباشرة من GitHub API وتتحدّث تلقائيًا.',
      repos: 'المستودعات العامة', stars: 'النجوم', forks: 'التفرعات', followers: 'المتابعون', prs: 'طلبات الدمج', issues: 'المشكلات المفتوحة', commits: 'الـCommits (آخر سنة)', commitsAll: 'الـCommits (منذ البداية)', 
      commentsAll: 'التعليقات العامة', commentsThreads: 'Issues وPRs شاركت فيها بتعليق', commentsRecent: 'التعليقات العامة الأخيرة', languages: 'أكثر اللغات استخدامًا', latest: 'أحدث المستودعات', updated: 'آخر تحديث', open: 'فتح حساب GitHub',
      loading: 'جارٍ تحميل بيانات GitHub…', failed: 'بيانات GitHub غير متاحة مؤقتًا.', retry: 'إعادة المحاولة',
      scopeAll: 'إجمالي التعليقات على الـIssues وطلبات الدمج والمناقشات والـCommits منذ إنشاء الحساب.', scopeThreads: 'عدد الـIssues وطلبات الدمج العامة التي علّق عليها الحساب منذ إنشائه. الرقم 0 يعني أنه لم تُكتب تعليقات عامة بعد.', scopeRecent: 'المتاح حاليًا من القناة العامة هو النشاط الأخير فقط.', scopeNone: 'إجمالي التعليقات غير متاح بعد.', publicOnly: 'يتم احتساب النشاط العام فقط، ولا تُحسب المستودعات الخاصة.',
      sourceLive: 'API مباشر', sourceSnapshot: 'Workflow الملف الشخصي', sourcePublic: 'API عام', sourceLast: 'آخر أرقام مؤكدة',
    },
    footer: { rights: 'جميع الحقوق محفوظة', location: 'القاهرة، مصر', personal: 'أحمد عادل', company: 'Archai Solutions', companyRole: 'المؤسس والرئيس التنفيذي · قنوات الشركة' },
    notFound: { title: 'الصفحة غير موجودة', text: 'هذه الصفحة غير موجودة أو تم نقلها.', home: 'العودة للرئيسية' },
  },
} as const

export const ui = (lang: Lang) => UI[lang === 'ar' ? 'ar' : 'en']
export const locale = (lang: Lang) => (lang === 'ar' ? 'ar-EG' : 'en-US')
export const fmtNumber = (value: number | null | undefined, lang: Lang) => (typeof value === 'number' ? value.toLocaleString(locale(lang)) : '—')
