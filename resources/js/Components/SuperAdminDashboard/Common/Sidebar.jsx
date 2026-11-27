import { Link, usePage } from '@inertiajs/react';

export default function Sidebar() {
  const { url } = usePage();
  const base = 'flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-all';
  const inactive = 'font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/50';
  const active = 'font-semibold bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-sm';

  return (
    <aside className="fixed right-0 top-0 h-full w-64 bg-white dark:bg-[#0e1424] border-l border-slate-200 dark:border-slate-800/80 z-50 flex flex-col justify-between py-6 px-4 transition-colors">
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <span className="material-symbols-outlined text-[24px]">school</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base text-slate-900 dark:text-white tracking-wide">منصة مدرستي</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">لوحة تحكم المنظومة</span>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5">
          <Link href="/super-admin/dashboard" className={`${base} ${url === '/super-admin/dashboard' ? active : inactive}`}>
            <span className="material-symbols-outlined text-[20px]">grid_view</span>
            <span>الرئيسية</span>
          </Link>
          <Link href="/super-admin/schools" className={`${base} ${url.startsWith('/super-admin/schools') ? active : inactive}`}>
            <span className="material-symbols-outlined text-[20px]">domain</span>
            <span>المدارس</span>
          </Link>
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
        <Link href="/logout" method="post" as="button" className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-medium text-sm text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300 transition-all">
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>تسجيل الخروج</span>
        </Link>
      </div>
    </aside>
  );
}