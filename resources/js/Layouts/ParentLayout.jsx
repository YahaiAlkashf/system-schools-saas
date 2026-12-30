import { Link, usePage } from '@inertiajs/react';

export default function ParentLayout({ children, schoolName = '' }) {
  const { props } = usePage();
  const user = props.auth?.user;

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FA] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4]">
      <header className="sticky top-0 z-30 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/brand/midrak-logo.jpg"
              alt="منصة مدراك"
              className="h-10 w-10 rounded-lg object-contain bg-white border border-[#E2E6EC] p-0.5"
            />
            <div>
              <div className="text-sm font-bold">بوابة ولي الأمر والأسرة — منصة مِدراك</div>
              <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{schoolName || user?.school?.name}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold hidden sm:inline">{user?.name}</span>
            <Link
              href="/logout"
              method="post"
              as="button"
              className="px-3 py-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] text-xs font-semibold hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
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
