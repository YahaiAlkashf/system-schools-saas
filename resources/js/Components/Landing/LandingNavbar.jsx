import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Icon } from './fx';

const LINKS = [
  ['#features', 'المميزات'],
  ['#toolkits', 'الحقائب'],
  ['#how', 'كيف تعمل'],
  ['#pricing', 'الباقات'],
  ['#faq', 'الأسئلة الشائعة'],
];

export default function LandingNavbar({ auth, canLogin = true, canRegister = true, brand = {} }) {
  const [open, setOpen] = useState(false);
  const nameAr = brand.name_ar || 'مدراك';

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg)]/95 backdrop-blur border-b border-[var(--line)]">
      <div className="max-w-6xl mx-auto px-5 lg:px-8 h-[68px] flex items-center justify-between gap-6">
        <a href="#" className="flex items-center gap-3">
          <img src="/images/brand/midrak-logo.jpg" alt={nameAr} className="h-10 w-10 rounded-lg object-cover border border-[var(--line)]" />
          <span className="text-xl font-bold">{nameAr}</span>
        </a>

        <nav className="hidden lg:flex items-center gap-7">
          {LINKS.map(([h, l]) => (
            <a key={h} href={h} className="text-sm font-medium text-[var(--muted)] hover:text-[var(--green)] transition-colors">{l}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {auth?.user ? (
            <Link href="/dashboard" className="btn btn-primary !py-2 !px-4 !text-sm">لوحة التحكم</Link>
          ) : (
            <>
              {canLogin && <Link href="/login" className="hidden sm:inline-flex px-3 py-2 text-sm font-medium hover:text-[var(--green)]">دخول</Link>}
              {canRegister && <Link href="/register" className="btn btn-primary !py-2 !px-4 !text-sm">ابدأ التجربة</Link>}
            </>
          )}
          <button type="button" aria-label="القائمة" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="lg:hidden w-10 h-10 rounded-lg border border-[var(--line)] flex items-center justify-center">
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-[var(--line)] px-5 py-3 flex flex-col swap">
          {LINKS.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="py-3 text-sm font-medium text-[var(--muted)]">{l}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
