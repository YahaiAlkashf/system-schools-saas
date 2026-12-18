import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  BeakerIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  ChevronDownIcon,
  ClipboardDocumentCheckIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  HomeIcon,
  TableCellsIcon,
  UserGroupIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import { resolveVpTrackLabel } from './Header';

const STAFF_LINKS = [
  { href: '/vice-principal/staff/teachers', label: 'المعلمون' },
  { href: '/vice-principal/staff/students', label: 'الطلاب' },
];

const ACADEMIC_LINKS = [
  { href: '/vice-principal/academic/supervision', label: 'المتابعة الصفية والمناوبة' },
  { href: '/vice-principal/academic/exams', label: 'الاختبارات والكنترول' },
];

const SCHOOL_AFFAIRS_LINKS = [
  { href: '/vice-principal/school-affairs/attendance-inquiries', label: 'الدوام والمساءلات الإدارية' },
  { href: '/vice-principal/school-affairs/custody-facilities', label: 'العُهد والمبنى والصيانة' },
];

const STUDENT_AFFAIRS_LINKS = [
  { href: '/vice-principal/student-affairs/behavior-permissions', label: 'السلوك والمواظبة والاستئذان' },
  { href: '/vice-principal/student-affairs/activities-guidance', label: 'التميز والأندية والمسابقات' },
];

const PLANS_LINKS = [
  { href: '/vice-principal/plans-programs/plans', label: 'الخطط التشغيلية والتحسين' },
  { href: '/vice-principal/plans-programs/circulars-programs', label: 'التعاميم والبرامج النوعية' },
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
  const user = props.auth?.user;
  const accessibleToolkits = props.auth?.accessibleToolkits;
  const hasToolkit = (key) => !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);
  const returnedApprovalsCount = props.notifications?.returned_approvals_count || 0;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const trackLabel = resolveVpTrackLabel(user?.vice_principal?.vp_track);
  const primaryGroup = detectPrimaryGroup(user?.vice_principal?.vp_track);

  const [staffOpen, setStaffOpen] = useState(url.startsWith('/vice-principal/staff'));
  const [academicOpen, setAcademicOpen] = useState(
    url.startsWith('/vice-principal/academic') || primaryGroup === 'academic'
  );
  const [schoolAffairsOpen, setSchoolAffairsOpen] = useState(
    url.startsWith('/vice-principal/school-affairs') || primaryGroup === 'school_affairs'
  );
  const [studentAffairsOpen, setStudentAffairsOpen] = useState(
    url.startsWith('/vice-principal/student-affairs') || primaryGroup === 'student_affairs'
  );
  const [plansOpen, setPlansOpen] = useState(url.startsWith('/vice-principal/plans-programs'));

  const directLinkClass = (active) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
      active
        ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
        : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
    }`;

  const renderGroup = ({ title, Icon, isOpen, toggle, isSection, links, highlight }) => (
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
          {highlight && (
            <span className="px-1.5 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[9.5px] font-bold shrink-0">
              مسارك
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
            <span>الرئيسية</span>
          </Link>

          {hasToolkit('educational_affairs') && (
            <Link href="/vice-principal/timetable" className={directLinkClass(url.startsWith('/vice-principal/timetable'))}>
              <TableCellsIcon className="w-4 h-4 shrink-0" />
              <span>الجدول وحصص الانتظار</span>
            </Link>
          )}

          {hasToolkit('labs_digital_library') && (
            <Link href="/vice-principal/labs-resources" className={directLinkClass(url.startsWith('/vice-principal/labs-resources'))}>
              <BeakerIcon className="w-4 h-4 shrink-0" />
              <span>المعامل ومصادر التعلم</span>
            </Link>
          )}

          <Link href="/vice-principal/calendar" className={directLinkClass(url.startsWith('/vice-principal/calendar'))}>
            <CalendarDaysIcon className="w-4 h-4 shrink-0" />
            <span>التقويم الدراسي</span>
          </Link>

          {hasToolkit('leadership') && (
            <Link href="/vice-principal/approvals" className={`${directLinkClass(url.startsWith('/vice-principal/approvals'))} justify-between`}>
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
          )}

          {renderGroup({
            title: 'منسوبو المدرسة',
            Icon: UsersIcon,
            isOpen: staffOpen,
            toggle: () => setStaffOpen(!staffOpen),
            isSection: url.startsWith('/vice-principal/staff'),
            links: STAFF_LINKS,
            highlight: false,
          })}

          <div className="my-2 border-t border-[#E2E6EC] dark:border-[#2B3036]" />

          {renderGroup({
            title: 'الشؤون التعليمية والاختبارات',
            Icon: AcademicCapIcon,
            isOpen: academicOpen,
            toggle: () => setAcademicOpen(!academicOpen),
            isSection: url.startsWith('/vice-principal/academic'),
            links: ACADEMIC_LINKS,
            highlight: primaryGroup === 'academic',
          })}

          {renderGroup({
            title: 'الشؤون المدرسية والعُهد',
            Icon: BuildingOffice2Icon,
            isOpen: schoolAffairsOpen,
            toggle: () => setSchoolAffairsOpen(!schoolAffairsOpen),
            isSection: url.startsWith('/vice-principal/school-affairs'),
            links: SCHOOL_AFFAIRS_LINKS,
            highlight: primaryGroup === 'school_affairs',
          })}

          {renderGroup({
            title: 'شؤون الطلاب والنشاط',
            Icon: UserGroupIcon,
            isOpen: studentAffairsOpen,
            toggle: () => setStudentAffairsOpen(!studentAffairsOpen),
            isSection: url.startsWith('/vice-principal/student-affairs'),
            links: STUDENT_AFFAIRS_LINKS,
            highlight: primaryGroup === 'student_affairs',
          })}

          {renderGroup({
            title: 'الخطط والتعاميم والبرامج',
            Icon: DocumentTextIcon,
            isOpen: plansOpen,
            toggle: () => setPlansOpen(!plansOpen),
            isSection: url.startsWith('/vice-principal/plans-programs'),
            links: PLANS_LINKS,
            highlight: false,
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
          <span>التوقيع والإعدادات</span>
        </Link>

        <Link
          href="/logout"
          method="post"
          as="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4 shrink-0" />
          <span>تسجيل الخروج</span>
        </Link>
      </div>
    </aside>
  );
}
