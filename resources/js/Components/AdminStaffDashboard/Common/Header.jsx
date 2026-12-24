import { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { BriefcaseIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTranslation } from '../../../hooks/useTranslation';
import LanguageSwitcher from '../../Common/LanguageSwitcher';
import NotificationBell from '../../Common/NotificationBell';

export default function Header() {
  const { t } = useTranslation();
  const { props } = usePage();
  const user = props.auth?.user;
  const jobTitle = user?.administrative_staff?.job_title || 'مساعد إداري / سكرتارية';
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (
      localStorage.theme === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      html.classList.add('dark');
      setIsDark(true);
    } else {
      html.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  const toggleDarkMode = () => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDark(false);
    } else {
      html.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDark(true);
    }
  };

  return (
    <header className="h-14 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036] px-6 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200">
      <div className="flex items-center gap-3 min-w-0">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold">
          <BriefcaseIcon className="w-3.5 h-3.5" />
          <span>{t('role.admin_staff_bag')}</span>
        </span>
        <span className="hidden sm:inline text-xs text-[#5A6577] dark:text-[#9AA3AF] truncate">
          {jobTitle}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        <NotificationBell fallbackUrl="/admin-staff/approvals" />
        <button
          type="button"
          onClick={toggleDarkMode}
          className="w-8 h-8 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-[#4A5568] dark:text-[#D1D5DB] flex items-center justify-center transition-colors cursor-pointer"
          title={isDark ? t('common.light_mode') : t('common.dark_mode')}
        >
          {isDark ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-2.5 ps-2 border-s border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="text-end hidden sm:block">
            <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] leading-tight">
              {user?.name || t('role.admin_staff')}
            </div>
            <div className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF] leading-tight">
              {user?.school?.name || 'المدرسة'}
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {(user?.name || 'إ').charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
}
