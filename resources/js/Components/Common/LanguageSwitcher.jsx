import { useState } from 'react';
import { router } from '@inertiajs/react';
import { GlobeAltIcon } from '@heroicons/react/24/outline';
import { useTranslation } from '../../hooks/useTranslation';

export default function LanguageSwitcher({ className = '' }) {
  const { locale } = useTranslation();
  const [switching, setSwitching] = useState(false);

  const nextLocale = locale === 'en' ? 'ar' : 'en';
  const buttonLabel = locale === 'en' ? 'العربية' : 'English';

  const handleSwitch = () => {
    if (switching) return;
    setSwitching(true);

    const nextDir = nextLocale === 'en' ? 'ltr' : 'rtl';
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLocale;
      document.documentElement.dir = nextDir;
    }

    router.post(
      '/locale',
      { locale: nextLocale },
      {
        preserveScroll: true,
        onFinish: () => setSwitching(false),
      }
    );
  };

  return (
    <button
      type="button"
      disabled={switching}
      onClick={handleSwitch}
      title={locale === 'en' ? 'التبديل إلى العربية (RTL)' : 'Switch to English (LTR)'}
      aria-label={buttonLabel}
      className={`h-8 px-2.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#4A5568] dark:text-[#D1D5DB] inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${className}`}
    >
      <GlobeAltIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
      <span>{buttonLabel}</span>
    </button>
  );
}
