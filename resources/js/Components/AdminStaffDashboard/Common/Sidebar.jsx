import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  ArrowRightOnRectangleIcon,
  BriefcaseIcon,
  CalendarDaysIcon,
  ChartBarSquareIcon,
  ChevronDownIcon,
  ClipboardDocumentCheckIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  HomeIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

const DIRECTORY_LINKS = [
  { href: '/admin-staff/directory/staff', label: 'دليل المنسوبين' },
  { href: '/admin-staff/directory/students', label: 'دليل الطلاب' },
];

const FORMS_LINKS = [
  { href: '/admin-staff/forms/staff-attendance', label: 'شؤون الموظفين والدوام' },
  { href: '/admin-staff/forms/student-admission', label: 'شؤون الطلاب والقبول' },
  { href: '/admin-staff/forms/daily-registers', label: 'السجلات الإدارية اليومية' },
  { href: '/admin-staff/forms/circulars-decisions', label: 'التعاميم والقرارات' },
];

export default function Sidebar() {
  const { url, props } = usePage();
  const user = props.auth?.user;
  const accessibleToolkits = props.auth?.accessibleToolkits;
  const hasToolkit = (key) => !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);
  const returnedApprovalsCount = props.notifications?.returned_approvals_count || 0;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const jobTitle = user?.administrative_staff?.job_title || 'مساعد إداري';

  const [dirOpen, setDirOpen] = useState(url.startsWith('/admin-staff/directory'));
  const [formsOpen, setFormsOpen] = useState(url.startsWith('/admin-staff/forms'));

  const directLinkClass = (active) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
      active
        ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
        : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
    }`;

  const renderGroup = ({ title, Icon, isOpen, toggle, isSection, links }) => (
    <div className="pt-1">
      <button
        type="button"
        onClick={toggle}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
          isSection
            ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
            : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
          <span className="truncate">{title}</span>
        </div>
        <ChevronDownIcon
          className={`w-3.5 h-3.5 text-[#8A94A6] transition-transform duration-150 shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
          {links.map((item) => {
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
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <aside className="fixed right-0 top-0 h-screen w-64 bg-white dark:bg-[#1C2024] border-l border-[#E2E6EC] dark:border-[#2B3036] z-40 flex flex-col justify-between overflow-y-auto transition-colors duration-200">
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
            <span>الرئيسية</span>
          </Link>

          {hasToolkit('admin_services') && (
            <>
              <Link href="/admin-staff/tickets" className={directLinkClass(url.startsWith('/admin-staff/tickets'))}>
                <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
                <span>سجل البلاغات والرفع للجهات</span>
              </Link>

              <Link href="/admin-staff/operational-plan" className={directLinkClass(url.startsWith('/admin-staff/operational-plan'))}>
                <ChartBarSquareIcon className="w-4 h-4 shrink-0" />
                <span>الخطة التشغيلية والشواهد</span>
              </Link>

              <Link href="/admin-staff/approvals" className={`${directLinkClass(url.startsWith('/admin-staff/approvals'))} justify-between`}>
                <span className="flex items-center gap-2.5 min-w-0">
                  <ClipboardDocumentCheckIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">معاملات الاعتماد</span>
                </span>
                {returnedApprovalsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold leading-none shrink-0">
                    {returnedApprovalsCount}
                  </span>
                )}
              </Link>
            </>
          )}

          <Link href="/admin-staff/calendar" className={directLinkClass(url.startsWith('/admin-staff/calendar'))}>
            <CalendarDaysIcon className="w-4 h-4 shrink-0" />
            <span>التقويم الدراسي</span>
          </Link>

          {renderGroup({
            title: 'دليل المنسوبين والطلاب',
            Icon: UsersIcon,
            isOpen: dirOpen,
            toggle: () => setDirOpen(!dirOpen),
            isSection: url.startsWith('/admin-staff/directory'),
            links: DIRECTORY_LINKS,
          })}

          <div className="my-2 border-t border-[#E2E6EC] dark:border-[#2B3036]" />

          {hasToolkit('admin_services') && renderGroup({
            title: 'النماذج والسجلات الإدارية',
            Icon: DocumentTextIcon,
            isOpen: formsOpen,
            toggle: () => setFormsOpen(!formsOpen),
            isSection: url.startsWith('/admin-staff/forms'),
            links: FORMS_LINKS,
          })}
        </nav>
      </div>

      {/* Bottom Settings & Logout */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#2B3036] space-y-1">
        <Link href="/admin-staff/settings" className={directLinkClass(url.startsWith('/admin-staff/settings'))}>
          <Cog6ToothIcon className="w-4 h-4 shrink-0" />
          <span>إعدادات التوقيع اليدوي</span>
        </Link>

        <Link
          href="/logout"
          method="post"
          as="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] transition-colors cursor-pointer"
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4 shrink-0" />
          <span>تسجيل الخروج</span>
        </Link>
      </div>
    </aside>
  );
}
