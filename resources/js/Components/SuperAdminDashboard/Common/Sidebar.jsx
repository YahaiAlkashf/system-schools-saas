import { Link, usePage } from '@inertiajs/react';

export default function Sidebar() {
  const { url } = usePage();

  const linkClass = (active) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
      active
        ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
        : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] hover:text-[#1A202C] dark:hover:text-[#ECEFF4]'
    }`;

  return (
    <aside className="fixed right-0 top-0 h-screen w-64 bg-white dark:bg-[#1C2024] border-l border-[#E2E6EC] dark:border-[#2B3036] z-40 flex flex-col justify-between overflow-y-auto transition-colors duration-200">
      <div className="flex flex-col">
        {/* Platform Identity */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-white text-[20px]">admin_panel_settings</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4] truncate">
                منصة مدرستي
              </span>
              <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] truncate">
                لوحة تحكم المنظومة
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col p-3 space-y-1">
          <Link href="/super-admin/dashboard" className={linkClass(url === '/super-admin/dashboard')}>
            <span className="material-symbols-outlined text-[18px]">dashboard</span>
            <span>الرئيسية</span>
          </Link>

          <Link href="/super-admin/schools" className={linkClass(url.startsWith('/super-admin/schools'))}>
            <span className="material-symbols-outlined text-[18px]">domain</span>
            <span>إدارة المدارس</span>
          </Link>

          <Link href="/super-admin/subscriptions" className={linkClass(url.startsWith('/super-admin/subscriptions'))}>
            <span className="material-symbols-outlined text-[18px]">payments</span>
            <span>الاشتراكات السنوية</span>
          </Link>

          <Link href="/super-admin/trials" className={linkClass(url.startsWith('/super-admin/trials'))}>
            <span className="material-symbols-outlined text-[18px]">science</span>
            <span>الحسابات التجريبية</span>
          </Link>

          <Link href="/super-admin/commerce" className={linkClass(url.startsWith('/super-admin/commerce'))}>
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            <span>المركز التجاري وZATCA</span>
          </Link>
        </nav>
      </div>

      {/* Footer Logout */}
      <div className="p-3 border-t border-[#E2E6EC] dark:border-[#2B3036] space-y-1">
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
