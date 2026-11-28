import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

const STAFF_LINKS = [
  { href: '/principal/staff/vice-principals', label: 'الوكلاء', icon: 'badge' },
  { href: '/principal/staff/counselors', label: 'المرشدون الطلابيون', icon: 'support_agent' },
  { href: '/principal/staff/admin-staff', label: 'الإداريون', icon: 'admin_panel_settings' },
  { href: '/principal/staff/teachers', label: 'المعلمون', icon: 'school' },
  { href: '/principal/staff/students', label: 'الطلاب', icon: 'groups' },
];

const PLANNING_GOVERNANCE_LINKS = [
  { href: '/principal/planning-governance/operational-plan', label: 'الخطة التشغيلية', icon: 'event_available' },
  { href: '/principal/planning-governance/councils-committees', label: 'المجالس واللجان', icon: 'diversity_3' },
  { href: '/principal/planning-governance/circulars-regulations', label: 'التعاميم واللوائح', icon: 'gavel' },
];

const EXTRA_SECTIONS = [
  { label: 'التعليم والتعلم', icon: 'menu_book' },
  { label: 'الموارد البشرية', icon: 'work_outline' },
  { label: 'الشؤون المالية والمرافق', icon: 'account_balance_wallet' },
  { label: 'شؤون الطلاب والأنشطة', icon: 'event_note' },
];

export default function Sidebar() {
  const { url, props } = usePage();
  const user = props.auth?.user;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const schoolMeta = [user?.school?.stage, user?.school?.city].filter(Boolean).join(' - ') || 'الإدارة المدرسية';

  const isStaffSection = url.startsWith('/principal/staff');
  const isPlanningSection = url.startsWith('/principal/planning-governance');
  const [staffOpen, setStaffOpen] = useState(isStaffSection);
  const [planningOpen, setPlanningOpen] = useState(isPlanningSection);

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
              <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] truncate">
                {schoolMeta}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col p-3 space-y-1">
          <Link
            href="/principal/dashboard"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url === '/principal/dashboard'
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">dashboard</span>
            <span>الرئيسية</span>
          </Link>

          {/* School Staff Group */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setStaffOpen(!staffOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isStaffSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">people_outline</span>
                <span>منسوبي المدرسة</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  staffOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {staffOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {STAFF_LINKS.map((item) => {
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

          <div className="my-2 border-t border-[#E2E6EC] dark:border-[#2B3036]" />

          {/* Task Assignments (توزيع المهام والتكاليف) */}
          <Link
            href="/principal/task-assignments"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
              url.startsWith('/principal/task-assignments')
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">assignment</span>
            <span>توزيع المهام والتكاليف</span>
          </Link>

          {/* Planning & Governance Group (التخطيط والحوكمة) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setPlanningOpen(!planningOpen)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                isPlanningSection
                  ? 'text-[#1A202C] dark:text-[#ECEFF4] bg-[#F3F5F7] dark:bg-[#252A30]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">policy</span>
                <span>التخطيط والحوكمة</span>
              </div>
              <span
                className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 ${
                  planningOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {planningOpen && (
              <div className="mt-1 mr-4 pr-3 border-r border-[#E2E6EC] dark:border-[#2B3036] flex flex-col space-y-0.5">
                {PLANNING_GOVERNANCE_LINKS.map((item) => {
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

          {/* Other Academic Departments */}
          <div className="space-y-0.5">
            {EXTRA_SECTIONS.map((sec) => (
              <button
                key={sec.label}
                type="button"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px] opacity-80">{sec.icon}</span>
                <span className="truncate">{sec.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* Footer Logout */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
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
