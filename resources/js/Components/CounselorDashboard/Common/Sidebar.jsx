import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  ClipboardDocumentCheckIcon,
  Cog6ToothIcon,
  DocumentCheckIcon,
  FolderOpenIcon,
  HeartIcon,
  HomeIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

const CARE_LINKS = [
  { href: '/counselor/care/cases-protection', label: 'دراسة الحالة والحماية والرعاية' },
];

const GUIDANCE_LINKS = [
  { href: '/counselor/guidance/behavior-sessions', label: 'الجلسات الإرشادية وتعديل السلوك' },
];

const SUPPORT_LINKS = [
  { href: '/counselor/support/academic-gifted', label: 'صعوبات التعلم والموهوبون' },
  { href: '/counselor/support/programs-reports', label: 'برامج التوجيه والتقارير' },
];

export default function Sidebar() {
  const { url, props } = usePage();
  const user = props.auth?.user;
  const accessibleToolkits = props.auth?.accessibleToolkits;
  const hasToolkit = (key) => !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);
  const returnedApprovalsCount = props.notifications?.returned_approvals_count || 0;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const specialty = user?.counselor?.specialty || 'التوجيه الطلابي';

  const [careOpen, setCareOpen] = useState(url.startsWith('/counselor/care'));
  const [guidanceOpen, setGuidanceOpen] = useState(url.startsWith('/counselor/guidance'));
  const [supportOpen, setSupportOpen] = useState(url.startsWith('/counselor/support'));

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
        {/* School & Counselor Identity */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] flex items-center justify-center shrink-0">
              <HeartIcon className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4] truncate" title={schoolName}>
                {schoolName}
              </span>
              <span className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold truncate">
                {specialty}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col p-3 space-y-1">
          <Link href="/counselor/dashboard" className={directLinkClass(url === '/counselor/dashboard')}>
            <HomeIcon className="w-4 h-4 shrink-0" />
            <span>الرئيسية</span>
          </Link>

          {hasToolkit('student_affairs') && (
            <Link href="/counselor/students" className={directLinkClass(url.startsWith('/counselor/students'))}>
              <UsersIcon className="w-4 h-4 shrink-0" />
              <span>دليل الطلاب والحالات الصحية</span>
            </Link>
          )}

          {hasToolkit('counseling_guidance') && (
            <>
              <Link href="/counselor/student-intake" className={directLinkClass(url.startsWith('/counselor/student-intake'))}>
                <DocumentCheckIcon className="w-4 h-4 shrink-0" />
                <span>استمارة حصر الطالب الشاملة</span>
              </Link>

              <Link href="/counselor/cases" className={directLinkClass(url.startsWith('/counselor/cases'))}>
                <FolderOpenIcon className="w-4 h-4 shrink-0" />
                <span>سجل الحالات السرية والجلسات</span>
              </Link>
            </>
          )}

          <Link href="/counselor/calendar" className={directLinkClass(url.startsWith('/counselor/calendar'))}>
            <CalendarDaysIcon className="w-4 h-4 shrink-0" />
            <span>التقويم الدراسي</span>
          </Link>

          <Link href="/counselor/approvals" className={`${directLinkClass(url.startsWith('/counselor/approvals'))} justify-between`}>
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

          <div className="my-2 border-t border-[#E2E6EC] dark:border-[#2B3036]" />

          {renderGroup({
            title: 'الرعاية والحماية السرية',
            Icon: ShieldCheckIcon,
            isOpen: careOpen,
            toggle: () => setCareOpen(!careOpen),
            isSection: url.startsWith('/counselor/care'),
            links: CARE_LINKS,
          })}

          {renderGroup({
            title: 'التوجيه التربوي والسلوكي',
            Icon: SparklesIcon,
            isOpen: guidanceOpen,
            toggle: () => setGuidanceOpen(!guidanceOpen),
            isSection: url.startsWith('/counselor/guidance'),
            links: GUIDANCE_LINKS,
          })}

          {renderGroup({
            title: 'الدعم التعليمي والبرامج',
            Icon: AcademicCapIcon,
            isOpen: supportOpen,
            toggle: () => setSupportOpen(!supportOpen),
            isSection: url.startsWith('/counselor/support'),
            links: SUPPORT_LINKS,
          })}
        </nav>
      </div>

      {/* Bottom Settings & Logout */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#2B3036] space-y-1">
        <Link href="/counselor/settings" className={directLinkClass(url.startsWith('/counselor/settings'))}>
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
