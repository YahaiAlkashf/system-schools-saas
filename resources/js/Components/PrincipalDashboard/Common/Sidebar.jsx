import { useLayoutEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { STAFF_LINKS, TOOLKIT_GROUPS } from './sidebarToolkits';
import { useTranslation } from '../../../hooks/useTranslation';

const SIDEBAR_SCROLL_KEY = 'principal_sidebar_scroll_top';
let savedSidebarScrollTop = 0;

export default function Sidebar() {
  const { url, props } = usePage();
  const { t } = useTranslation();
  const user = props.auth?.user;
  const accessibleToolkits = props.auth?.accessibleToolkits;
  const hasToolkit = (key) => !key || !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);

  const pendingApprovalsCount = props.notifications?.pending_approvals_count || 0;
  const schoolName = user?.school?.name || 'إدارة المدرسة';
  const schoolMeta = [user?.school?.stage, user?.school?.city].filter(Boolean).join(' - ') || 'الإدارة المدرسية';

  const isGovernmentSchool = (user?.school?.education_type || 'government') === 'government';
  const visibleStaffLinks = STAFF_LINKS.filter((item) => hasToolkit(item.toolkitKey));
  const visibleToolkitGroups = TOOLKIT_GROUPS
    .filter((group) => hasToolkit(group.key))
    .map((group) => ({
      ...group,
      links: group.links.filter((item) => !(item.hideForGovernment && isGovernmentSchool)),
    }))
    .filter((group) => group.links.length > 0);

  const isStaffSection = url.startsWith('/principal/staff');
  const [staffOpen, setStaffOpen] = useState(isStaffSection);

  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};
    TOOLKIT_GROUPS.forEach((group) => {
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

  const navLinkClass = (active) =>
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
        {/* School Identity & Official Midrak Logo */}
        <div
          className="px-4 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]"
          style={{ borderTopWidth: '3px', borderTopColor: props.auth?.branding?.brand_color || '#1B5E4B' }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/images/brand/midrak-logo.jpg"
              alt="منصة مدراك"
              className="w-11 h-11 rounded-lg object-cover border border-[#E2E6EC] dark:border-[#2B3036] bg-white shrink-0 shadow-xs"
            />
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
          {/* Core System Links */}
          <Link href="/principal/dashboard" className={navLinkClass(url === '/principal/dashboard')}>
            <span className="material-symbols-outlined text-[18px]">dashboard</span>
            <span>{t('nav.dashboard')}</span>
          </Link>

          <Link href="/principal/toolkits" className={navLinkClass(url.startsWith('/principal/toolkits'))}>
            <span className="material-symbols-outlined text-[18px]">work_history</span>
            <span>{t('nav.toolkits')}</span>
          </Link>

          <Link href="/principal/bags-registry" className={navLinkClass(url.startsWith('/principal/bags-registry'))}>
            <span className="material-symbols-outlined text-[18px]">inventory_2</span>
            <span>{t('nav.bags_registry', 'السجل الشامل للحقائب (892)')}</span>
          </Link>

          <Link href="/principal/compliance-center" className={navLinkClass(url.startsWith('/principal/compliance-center'))}>
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span>مركز التوافق التنظيمي</span>
          </Link>

          <Link href="/principal/national-excellence" className={navLinkClass(url.startsWith('/principal/national-excellence'))}>
            <span className="material-symbols-outlined text-[18px]">emoji_events</span>
            <span>التميز الوطني والتحكيم السري</span>
          </Link>

          <Link href="/principal/calendar" className={navLinkClass(url.startsWith('/principal/calendar'))}>
            <span className="material-symbols-outlined text-[18px]">calendar_month</span>
            <span>{t('nav.calendar')}</span>
          </Link>

          {hasToolkit('leadership') && (
            <Link
              href="/principal/approvals"
              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
                url.startsWith('/principal/approvals')
                  ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="material-symbols-outlined text-[18px]">approval</span>
                <span className="truncate">{t('nav.approvals')}</span>
              </span>
              {pendingApprovalsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#B45309] dark:bg-[#D97706] text-white text-[10px] font-bold leading-none shrink-0">
                  {pendingApprovalsCount}
                </span>
              )}
            </Link>
          )}

          <Link href="/principal/ai-assistant" className={navLinkClass(url.startsWith('/principal/ai-assistant'))}>
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>{t('nav.ai_assistant')}</span>
          </Link>

          <Link href="/principal/member-files" className={navLinkClass(url.startsWith('/principal/member-files'))}>
            <span className="material-symbols-outlined text-[18px]">folder_shared</span>
            <span>{t('nav.member_files')}</span>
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
                <span>{t('nav.school_staff')}</span>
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
                      <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                      <span>{t(item.labelKey, item.label)}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Toolkits Section Divider */}
          {visibleToolkitGroups.length > 0 && (
            <div className="pt-3 pb-1 px-2 flex items-center justify-between border-t border-[#E2E6EC] dark:border-[#2B3036] mt-2">
              <span className="text-[10px] font-bold tracking-wide text-[#8A94A6] dark:text-[#7B8494]">
                {t('common.active_toolkits')} ({visibleToolkitGroups.length})
              </span>
            </div>
          )}

          {/* Dynamic 12 Toolkits */}
          {visibleToolkitGroups.map((group) => {
            if (group.links.length === 1) {
              const single = group.links[0];
              const isActive = url.startsWith(single.href);
              return (
                <Link
                  key={group.key}
                  href={single.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={navLinkClass(isActive)}
                >
                  <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE]">
                    {group.icon}
                  </span>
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
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-[18px] text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0">
                      {group.icon}
                    </span>
                    <span className="truncate">{t(group.labelKey, group.label)}</span>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[16px] text-[#8A94A6] transition-transform duration-150 shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    expand_more
                  </span>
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
                          className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${
                            isActive
                              ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white font-semibold'
                              : 'text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4] font-medium'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px] shrink-0">{item.icon}</span>
                          <span className="truncate">{t(item.labelKey, item.label)}</span>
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
        <Link href="/principal/settings" className={navLinkClass(url.startsWith('/principal/settings'))}>
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>{t('common.settings_signature_stamp')}</span>
        </Link>

        <Link
          href="/logout"
          method="post"
          as="button"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>{t('common.logout')}</span>
        </Link>
      </div>
    </aside>
  );
}
