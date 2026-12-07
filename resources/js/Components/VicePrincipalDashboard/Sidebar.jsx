import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

// الصفحات المباشرة للأدوات اليومية (نفس أسلوب لوحة المدير)
const DIRECT_LINKS = [
  { href: '/vice-principal/dashboard', label: 'الرئيسية', icon: 'dashboard' },
  { href: '/vice-principal/timetable', label: 'الجدول وحصص الانتظار', icon: 'table_chart' },
  { href: '/vice-principal/calendar', label: 'التقويم الدراسي', icon: 'calendar_month' },
  { href: '/vice-principal/approvals', label: 'معاملات الاعتماد', icon: 'fact_check' },
  { href: '/vice-principal/staff', label: 'المعلمون والطلاب', icon: 'groups' },
  { href: '/vice-principal/archive', label: 'الأرشيف والطباعة', icon: 'inventory_2' },
];

// التصنيفات الأربعة القابلة للطي كما في ملف العميل (منظومة وكلاء المدرسة)
const ALL_TRACKS = ['educational', 'school_affairs', 'student_affairs', 'general'];

const CATEGORIES = [
  {
    key: 'educational',
    label: 'الشؤون التعليمية والاختبارات',
    icon: 'menu_book',
    tracks: ['educational'],
    items: [
      { href: '/vice-principal/educational/classroom-follow-up', label: 'المتابعة الصفية والمناوبة', icon: 'co_present' },
      { href: '/vice-principal/educational/exams-control', label: 'الاختبارات والكنترول', icon: 'analytics' },
    ],
  },
  {
    key: 'school-affairs',
    label: 'الشؤون المدرسية والعُهد',
    icon: 'badge',
    tracks: ['school_affairs'],
    items: [
      { href: '/vice-principal/school-affairs/attendance-discipline', label: 'الدوام والمساءلات الإدارية', icon: 'badge' },
      { href: '/vice-principal/school-affairs/custody-facilities', label: 'العُهد والمبنى والمرافق', icon: 'inventory_2' },
    ],
  },
  {
    key: 'student-affairs',
    label: 'شؤون الطلاب والنشاط',
    icon: 'event_note',
    tracks: ['student_affairs'],
    items: [
      { href: '/vice-principal/student-affairs/behavior-attendance', label: 'السلوك والمواظبة والاستئذان', icon: 'gavel' },
      { href: '/vice-principal/student-affairs/excellence-clubs', label: 'التميز والأندية والمسابقات', icon: 'celebration' },
    ],
  },
  {
    key: 'plans',
    label: 'الخطط والتعاميم والبرامج',
    icon: 'policy',
    tracks: ALL_TRACKS,
    items: [
      { href: '/vice-principal/plans/school-improvement', label: 'الخطط المدرسية والتحسين', icon: 'policy' },
      { href: '/vice-principal/plans/circulars-programs', label: 'التعاميم والبرامج النوعية', icon: 'campaign' },
    ],
  },
];

const STORAGE_KEY = 'vice-principal.sidebar.sections';

function readStoredSections() {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

export default function Sidebar() {
  const { url, props } = usePage();
  const user = props.auth?.user;
  const track = props.auth?.vp_track || 'general';
  const trackLabel = props.auth?.vp_track_label || 'وكيل المدرسة';
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const schoolMeta =
    [user?.school?.stage, user?.school?.city].filter(Boolean).join(' - ') || 'وكالة الشؤون المدرسية';

  // الوكيل الشامل يرى كل التصنيفات، ووكيل كل مسار يرى تصنيف مساره والتصنيفات المشتركة.
  const categories = CATEGORIES.filter(
    (category) => track === 'general' || category.tracks.includes(track),
  );

  const [openSections, setOpenSections] = useState(() => {
    const stored = readStoredSections();
    const initial = {};

    categories.forEach((category) => {
      const isCurrentSection = url.startsWith(`/vice-principal/${category.key}/`);
      const autoOpen = category.tracks.length === 1 && category.tracks.includes(track);
      initial[category.key] = isCurrentSection || (stored[category.key] ?? autoOpen);
    });

    return initial;
  });

  const toggleSection = (key) => {
    setOpenSections((previous) => {
      const next = { ...previous, [key]: !previous[key] };

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // التخزين المحلي غير متاح في هذا المتصفح، فتبقى الحالة داخل الصفحة الحالية.
      }

      return next;
    });
  };

  return (
    <aside className="fixed right-0 top-0 h-screen w-64 bg-white dark:bg-[#1C2024] border-l border-[#E2E6EC] dark:border-[#2B3036] z-40 flex flex-col justify-between overflow-y-auto transition-colors duration-200">
      <div className="flex flex-col">
        {/* School Identity */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-white text-[20px]">account_balance</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4] truncate" title={schoolName}>
                {schoolName}
              </span>
              <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] truncate">{schoolMeta}</span>
            </div>
          </div>
          <div className="mt-2.5 inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold">
            <span className="material-symbols-outlined text-[14px]">verified_user</span>
            <span>{trackLabel}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col p-3 space-y-1">
          {DIRECT_LINKS.map((item) => {
            const isActive =
              item.href === '/vice-principal/dashboard' ? url === item.href : url.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                    : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="my-2 border-t border-[#E2E6EC] dark:border-[#2B3036]" />

          {categories.map((category) => {
            const isSectionActive = url.startsWith(`/vice-principal/${category.key}/`);
            const isOpen = Boolean(openSections[category.key]);

            return (
              <div key={category.key} className="pt-1">
                <button
                  type="button"
                  onClick={() => toggleSection(category.key)}
                  aria-expanded={isOpen}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    isSectionActive
                      ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                      : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">
                      {category.icon}
                    </span>
                    <span>{category.label}</span>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                    {category.items.map((item) => {
                      const isActive = url.startsWith(item.href);

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                            isActive
                              ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                              : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer Settings & Logout */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#2B3036] space-y-1">
        <Link
          href="/vice-principal/settings"
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
            url.startsWith('/vice-principal/settings')
              ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
              : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>الإعدادات والتوقيع</span>
        </Link>

        <Link
          href="/logout"
          method="post"
          as="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>تسجيل الخروج</span>
        </Link>
      </div>
    </aside>
  );
}
