import { useLayoutEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  ArrowRightOnRectangleIcon,
  BriefcaseIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  HomeIcon,
  UserGroupIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import { useTranslation } from '../../../hooks/useTranslation';

const SIDEBAR_SCROLL_KEY = 'admin_staff_sidebar_scroll_top';
let savedSidebarScrollTop = 0;

const ADMIN_STAFF_TOOLKIT_GROUPS = [
  {
    key: 'school_finance_facilities',
    labelKey: 'toolkit.school_finance_facilities',
    label: 'الشؤون الإدارية والمالية',
    Icon: DocumentTextIcon,
    links: [
      { href: '/admin-staff/tickets', labelKey: 'admin.link.tickets', label: 'سجل البلاغات والرفع للجهات' },
      { href: '/admin-staff/operational-plan', labelKey: 'admin.link.operational_plan', label: 'الخطة التشغيلية والشواهد' },
      { href: '/admin-staff/approvals', labelKey: 'nav.approvals_tracking', label: 'معاملات الاعتماد', showReturnedBadge: true },
      { href: '/admin-staff/forms/staff-attendance', labelKey: 'admin.link.staff_attendance', label: 'شؤون الموظفين والدوام' },
      { href: '/admin-staff/forms/daily-registers', labelKey: 'admin.link.daily_registers', label: 'السجلات الإدارية اليومية' },
      { href: '/admin-staff/forms/circulars-decisions', labelKey: 'admin.link.circulars_decisions', label: 'التعاميم والقرارات' },
    ],
  },
  {
    key: 'student_affairs',
    labelKey: 'admin.toolkit.student_affairs',
    label: 'شؤون الطلاب والقبول',
    Icon: UserGroupIcon,
    links: [
      { href: '/admin-staff/directory/students', labelKey: 'nav.student_directory', label: 'دليل الطلاب' },
      { href: '/admin-staff/forms/student-admission', labelKey: 'admin.link.student_admission', label: 'نماذج القبول والتسجيل' },
    ],
  },
];

export default function Sidebar() {
  const { url, props } = usePage();
  const { t } = useTranslation();
  const user = props.auth?.user;
  const accessibleToolkits = props.auth?.accessibleToolkits;
  const hasToolkit = (key) => !key || !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);
  const returnedApprovalsCount = props.notifications?.returned_approvals_count || 0;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const jobTitle = user?.administrative_staff?.job_title || 'مساعد إداري';

  const visibleToolkitGroups = ADMIN_STAFF_TOOLKIT_GROUPS.filter((group) => hasToolkit(group.key));

  const [openGroups, setOpenGroups] = useState(() => {
    const initial = { school_finance_facilities: true };
    ADMIN_STAFF_TOOLKIT_GROUPS.forEach((group) => {
      if (group.links.some((item) => url.startsWith(item.href))) {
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
        {/* Identity */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] flex items-center justify-center shrink-0">
              <BriefcaseIcon className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4] truncate" title={schoolName}>
                {schoolName}
              </span>
              <span className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold truncate">
                {jobTitle}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col p-3 space-y-1">
          <Link href="/admin-staff/dashboard" className={directLinkClass(url === '/admin-staff/dashboard')}>
            <HomeIcon className="w-4 h-4 shrink-0" />
            <span>{t('nav.dashboard')}</span>
          </Link>

          <Link href="/admin-staff/calendar" className={directLinkClass(url.startsWith('/admin-staff/calendar'))}>
            <CalendarDaysIcon className="w-4 h-4 shrink-0" />
            <span>{t('nav.calendar')}</span>
          </Link>

          <Link href="/admin-staff/directory/staff" className={directLinkClass(url.startsWith('/admin-staff/directory/staff'))}>
            <UsersIcon className="w-4 h-4 shrink-0" />
            <span>{t('nav.staff_directory')}</span>
          </Link>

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

      {/* Bottom Settings & Logout */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#2B3036] space-y-1">
        <Link href="/admin-staff/settings" className={directLinkClass(url.startsWith('/admin-staff/settings'))}>
          <Cog6ToothIcon className="w-4 h-4 shrink-0" />
          <span>{t('common.settings_signature')}</span>
        </Link>

        <Link
          href="/logout"
          method="post"
          as="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] transition-colors cursor-pointer"
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4 shrink-0" />
          <span>{t('common.logout')}</span>
        </Link>
      </div>
    </aside>
  );
}
