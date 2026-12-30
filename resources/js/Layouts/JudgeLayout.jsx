import { Link, usePage } from '@inertiajs/react';

export default function JudgeLayout({ children }) {
  const { props } = usePage();
  const user = props.auth?.user;

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4]">
      <header className="sticky top-0 z-30 bg-[#1E3A5F] text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/images/brand/midrak-logo.jpg" alt="مدراك" className="h-10 w-10 rounded-lg bg-white p-0.5 object-contain" />
            <div>
              <div className="text-sm font-bold">بوابة التحكيم السري (Blind Judging) — برنامج مِدراك الوطني للتميز</div>
              <div className="text-[11px] text-blue-200">هوية المدارس والمتقدمين مشفّرة بالكامل • استمارة MID-J05</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold hidden sm:inline">{user?.name}</span>
            <Link
              href="/logout"
              method="post"
              as="button"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              تسجيل الخروج
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {children}
      </main>
    </div>
  );
}
