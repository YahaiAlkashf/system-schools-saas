import { Link } from '@inertiajs/react';

export default function LandingNavbar({ auth, canLogin = true, canRegister = true, brand = {} }) {
  const nameAr = brand.name_ar || 'مدراك';
  const nameEn = brand.name_en || 'MIDRAK';

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F5]/95 backdrop-blur-sm border-b border-[#DCE3DE]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-6">
        {/* Right: Wordmark */}
        <a
          href="#"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35] rounded"
        >
          <div
            className="w-9 h-9 rounded-md bg-[#0F4C35] flex items-center justify-center text-white shrink-0"
            aria-hidden="true"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <path d="M14 17.5h7M17.5 14v7" />
            </svg>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-semibold text-[#14211C] tracking-tight">{nameAr}</span>
            <span className="font-midrak-mono text-xs text-[#526059] hidden sm:inline">{nameEn}</span>
          </div>
        </a>

        {/* Center: 4 Clean Navigation Links */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-8">
          <a href="#toolkits" className="text-sm font-semibold text-[#526059] hover:text-[#0F4C35] transition-colors">
            الحقائب
          </a>
          <a href="#story" className="text-sm font-semibold text-[#526059] hover:text-[#0F4C35] transition-colors">
            كيف تعمل
          </a>
          <a href="#pricing" className="text-sm font-semibold text-[#526059] hover:text-[#0F4C35] transition-colors">
            الباقات
          </a>
          <a href="#faq" className="text-sm font-semibold text-[#526059] hover:text-[#0F4C35] transition-colors">
            الأسئلة الشائعة
          </a>
        </nav>

        {/* Left: Auth Actions */}
        <div className="flex items-center gap-2">
          {auth?.user ? (
            <>
              <Link
                href="/subscribe"
                className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-transparent text-[#14211C] text-sm font-semibold border border-[#DCE3DE] hover:border-[#0F4C35] hover:text-[#0F4C35] transition-colors"
              >
                الاشتراكات
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#0F4C35] text-white text-sm font-semibold border border-[#0F4C35] hover:bg-[#14211C] hover:border-[#14211C] transition-colors"
              >
                لوحة التحكم
              </Link>
            </>
          ) : (
            <>
              {canLogin && (
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-transparent text-[#14211C] text-sm font-semibold border border-transparent hover:bg-[#F1F3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35] transition-colors"
                >
                  دخول
                </Link>
              )}
              {canRegister && (
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#0F4C35] text-white text-sm font-semibold border border-[#0F4C35] hover:bg-[#14211C] hover:border-[#14211C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C35] focus-visible:ring-offset-2 transition-colors"
                >
                  ابدأ التجربة
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
