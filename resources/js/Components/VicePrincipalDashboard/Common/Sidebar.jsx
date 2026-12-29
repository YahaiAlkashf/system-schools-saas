import { useLayoutEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  BeakerIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  HomeIcon,
  UserGroupIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import { resolveVpTrackLabel } from './Header';
import { useTranslation } from '../../../hooks/useTranslation';

const SIDEBAR_SCROLL_KEY = 'vp_sidebar_scroll_top';
let savedSidebarScrollTop = 0;

const STAFF_LINKS = [
  { href: '/vice-principal/staff/teachers', labelKey: 'nav.teachers', label: 'المعلمون', toolkitKey: 'smart_teacher' },
  { href: '/vice-principal/staff/students', labelKey: 'nav.students', label: 'الطلاب', toolkitKey: 'student_affairs' },
];

const VP_TOOLKIT_GROUPS = [
  {
    key: 'leadership',
    labelKey: 'toolkit.leadership',
    label: 'القيادة المدرسية',
    Icon: DocumentTextIcon,
    trackMatch: null,
    links: [
      { href: '/vice-principal/approvals', labelKey: 'nav.approvals_tracking', label: 'معاملات الاعتماد', showReturnedBadge: true },
      { href: '/vice-principal/plans-programs/plans', labelKey: 'vp.link.plans', label: 'الخطط التشغيلية والتحسين' },
      { href: '/vice-principal/plans-programs/circulars-programs', labelKey: 'vp.link.circulars_programs', label: 'التعاميم والبرامج النوعية' },
    ],
  },
  {
    key: 'educational_affairs',
    labelKey: 'toolkit.educational_affairs',
    label: 'الشؤون التعليمية',
    Icon: AcademicCapIcon,
    trackMatch: 'academic',
    links: [
      { href: '/vice-principal/timetable', labelKey: 'vp.link.timetable', label: 'الجدول وحصص الانتظار' },
      { href: '/vice-principal/academic/supervision', labelKey: 'vp.link.supervision', label: 'المتابعة الصفية والمناوبة' },
    ],
  },
  {
    key: 'exams_assessment',
    labelKey: 'toolkit.exams_assessment',
    label: 'الاختبارات والتقويم',
    Icon: DocumentTextIcon,
    trackMatch: 'academic',
    links: [
      { href: '/vice-principal/academic/exams', labelKey: 'vp.link.exams', label: 'الاختبارات والكنترول' },
    ],
  },
  {
    key: 'school_finance_facilities',
    labelKey: 'vp.toolkit.school_finance_facilities',
    label: 'الشؤون الإدارية والمالية',
    Icon: BuildingOffice2Icon,
    trackMatch: 'school_affairs',
    links: [
      { href: '/vice-principal/school-affairs/attendance-inquiries', labelKey: 'vp.link.attendance_inquiries', label: 'الدوام والمساءلات الإدارية' },
      { href: '/vice-principal/school-affairs/custody-facilities', labelKey: 'vp.link.custody_facilities', label: 'العُهد والمبنى والصيانة' },
    ],
  },
  {
    key: 'student_affairs',
    labelKey: 'toolkit.student_affairs',
    label: 'شؤون الطلاب',
    Icon: UserGroupIcon,
    trackMatch: 'student_affairs',
    links: [
      { href: '/vice-principal/student-affairs/behavior-permissions', labelKey: 'vp.link.behavior_permissions', label: 'السلوك والمواظبة والاستئذان' },
    ],
  },
  {
    key: 'activities_media',
    labelKey: 'toolkit.activities_media',
    label: 'النشاط الطلابي والإعلام',
    Icon: UserGroupIcon,
    trackMatch: 'student_affairs',
    links: [
      { href: '/vice-principal/student-affairs/activities-guidance', labelKey: 'vp.link.activities_guidance', label: 'التميز والأندية والمسابقات' },
    ],
  },
  {
    key: 'labs_digital_library',
    labelKey: 'vp.toolkit.labs_digital_library',
    label: 'المعامل ومصادر التعلم',
    Icon: BeakerIcon,
    trackMatch: null,
    links: [
      { href: '/vice-principal/labs-resources', labelKey: 'vp.toolkit.labs_digital_library', label: 'المعامل ومصادر التعلم' },
    ],
  },
];

function detectPrimaryGroup(rawTrack = '') {
  const t = String(rawTrack || '').toLowerCase();
  if (t.includes('academic') || t.includes('تعليم')) return 'academic';
  if (t.includes('school') || t.includes('مدرس')) return 'school_affairs';
  if (t.includes('student') || t.includes('طلاب')) return 'student_affairs';
  return 'general';
}

export default function Sidebar() {
  const { url, props } = usePage();
  const { t, isEn } = useTranslation();
  const user = props.auth?.user;
  const accessibleToolkits = props.auth?.accessibleToolkits;
  const hasToolkit = (key) => !key || !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);
  const returnedApprovalsCount = props.notifications?.returned_approvals_count || 0;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const trackLabel = isEn ? t('role.vice_principal') : resolveVpTrackLabel(user?.vice_principal?.vp_track);
  const primaryGroup = detectPrimaryGroup(user?.vice_principal?.vp_track);

  const visibleStaffLinks = STAFF_LINKS.filter((item) => hasToolkit(item.toolkitKey));
  const visibleToolkitGroups = VP_TOOLKIT_GROUPS.filter((group) => hasToolkit(group.key));

  const [staffOpen, setStaffOpen] = useState(url.startsWith('/vice-principal/staff'));
  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};
    VP_TOOLKIT_GROUPS.forEach((group) => {
      const hasActive = group.links.some((item) => url.startsWith(item.href));
      if (hasActive || (group.trackMatch && group.trackMatch === primaryGroup)) {
        initial[group.key] = true;
      }
    });
    return initial;
  });

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const asideRef = useRef(null);

  useLayoutEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    let target = savedSidebarScrollTop;
    if (!target) {
      try {
        target = Number(sessionStorage.getItem(SIDEBAR_SCROLL_KEY) || 0);
      } catch {
        target = 0;
      }
    }
    if (target > 0) {
      el.scrollTop = target;
    }
  }, [url]);

  const handleSidebarScroll = (e) => {
    const top = e.currentTarget.scrollTop;
    savedSidebarScrollTop = top;
    try {
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(top));
    } catch {
      // ignore storage quota errors
    }
  };

  const directLinkClass = (active) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
      active
        ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
        : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
    }`;

  return (
    <aside
      ref={asideRef}
      onScroll={handleSidebarScroll}
      className="fixed start-0 top-0 h-screen w-64 bg-white dark:bg-[#1C2024] border-e border-[#E2E6EC] dark:border-[#2B3036] z-40 flex flex-col justify-between overflow-y-auto transition-colors duration-200"
    >
      <div className="flex flex-col">
        {/* School & VP Identity */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] flex items-center justify-center shrink-0 text-white">
              <BuildingOffice2Icon className="w-5 h-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4] truncate" title={schoolName}>
                {schoolName}
              </span>
              <span className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold truncate">
                {trackLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col p-3 space-y-1">
          <Link href="/vice-principal/dashboard" className={directLinkClass(url === '/vice-principal/dashboard')}>
            <HomeIcon className="w-4 h-4 shrink-0" />
            <span>{t('nav.dashboard')}</span>
          </Link>

          <Link href="/vice-principal/calendar" className={directLinkClass(url.startsWith('/vice-principal/calendar'))}>
            <CalendarDaysIcon className="w-4 h-4 shrink-0" />
            <span>{t('nav.calendar')}</span>
          </Link>

          {visibleStaffLinks.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setStaffOpen(!staffOpen)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  url.startsWith('/vice-principal/staff')
                    ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                    : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <UsersIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
                  <span className="truncate">{t('nav.school_staff')}</span>
                </div>
                <ChevronDownIcon
                  className={`w-3.5 h-3.5 text-[#8A94A6] transition-transform duration-150 shrink-0 ${
                    staffOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {staffOpen && (
                <div className="mt-1 ms-4 ps-3 border-s border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                  {visibleStaffLinks.map((item) => {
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
                        <span className="truncate">{t(item.labelKey, item.label)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {visibleToolkitGroups.length > 0 && (
            <div className="pt-3 pb-1 px-2 flex items-center justify-between border-t border-[#E2E6EC] dark:border-[#2B3036] mt-2">
              <span className="text-[10px] font-bold tracking-wide text-[#8A94A6] dark:text-[#7B8494]">
                {t('common.active_toolkits')} ({visibleToolkitGroups.length})
              </span>
            </div>
          )}

          {visibleToolkitGroups.map((group) => {
            const Icon = group.Icon;
            if (group.links.length === 1) {
              const single = group.links[0];
              const isActive = url.startsWith(single.href);
              return (
                <Link key={group.key} href={single.href} className={directLinkClass(isActive)}>
                  <Icon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
                  <span className="truncate">{t(group.labelKey, group.label)}</span>
                </Link>
              );
            }

            const isGroupActive = group.links.some((item) => url.startsWith(item.href));
            const isOpen = !!openGroups[group.key];
            const highlight = Boolean(group.trackMatch && group.trackMatch === primaryGroup);

            return (
              <div key={group.key} className="pt-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    isGroupActive
                      ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                      : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
                    <span className="truncate">{t(group.labelKey, group.label)}</span>
                    {highlight && (
                      <span className="px-1.5 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[9.5px] font-bold shrink-0">
                        {t('common.your_track')}
                      </span>
                    )}
                  </div>
                  <ChevronDownIcon
                    className={`w-3.5 h-3.5 text-[#8A94A6] transition-transform duration-150 shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="mt-1 ms-4 ps-3 border-s border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                    {group.links.map((item) => {
                      const isActive = url.startsWith(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                            isActive
                              ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                              : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                          }`}
                        >
                          <span className="truncate">{t(item.labelKey, item.label)}</span>
                          {item.showReturnedBadge && returnedApprovalsCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold leading-none shrink-0">
                              {returnedApprovalsCount}
                            </span>
                          )}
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
          className={directLinkClass(url.startsWith('/vice-principal/settings'))}
        >
          <Cog6ToothIcon className="w-4 h-4 shrink-0" />
          <span>{t('common.signature_and_settings')}</span>
        </Link>

        <Link
          href="/logout"
          method="post"
          as="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4 shrink-0" />
          <span>{t('common.logout')}</span>
        </Link>
      </div>
    </aside>
  );
}
