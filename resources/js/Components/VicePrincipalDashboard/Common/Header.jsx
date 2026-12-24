import { usePage } from '@inertiajs/react';
import { CalendarDaysIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../../Context/ThemeContext';
import { useTranslation } from '../../../hooks/useTranslation';
import LanguageSwitcher from '../../Common/LanguageSwitcher';
import NotificationBell from '../../Common/NotificationBell';

const TRACK_LABELS = {
  academic: 'وكيل الشؤون التعليمية',
  school_affairs: 'وكيل الشؤون المدرسية',
  student_affairs: 'وكيل شؤون الطلاب',
  general: 'وكيل المدرسة',
};

export function resolveVpTrackLabel(rawTrack) {
  if (!rawTrack) return 'وكيل المدرسة';
  if (TRACK_LABELS[rawTrack]) return TRACK_LABELS[rawTrack];
  return rawTrack.startsWith('وكيل') ? rawTrack : `وكيل ${rawTrack}`;
}

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { t, isEn } = useTranslation();
  const { props } = usePage();
  const user = props.auth?.user;
  const isDark = theme === 'dark';
  const trackLabel = isEn ? t('role.vice_principal') : resolveVpTrackLabel(user?.vice_principal?.vp_track);

  const todayFormatted = new Intl.DateTimeFormat(isEn ? 'en-US' : 'ar-SA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-30 h-14 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036] px-6 flex items-center justify-between gap-4 transition-colors duration-200">
      <div className="flex items-center gap-2 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
        <CalendarDaysIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
        <span className="font-medium">{todayFormatted}</span>
      </div>

      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        <NotificationBell fallbackUrl="/vice-principal/approvals" />

        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? t('common.switch_to_light') : t('common.switch_to_dark')}
          aria-label={isDark ? t('common.light_mode') : t('common.dark_mode')}
          className="h-8 px-2.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#4A5568] dark:text-[#D1D5DB] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
        >
          {isDark ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
          <span className="hidden sm:inline">{isDark ? t('common.light_mode') : t('common.dark_mode')}</span>
        </button>

        <div className="h-5 w-px bg-[#E2E6EC] dark:bg-[#2B3036]" />

        <div className="flex items-center gap-2.5">
          <div className="flex flex-col text-end">
            <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] leading-tight">
              {user?.name || t('role.vice_principal')}
            </span>
            <span className="text-[11px] text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold leading-tight">
              {trackLabel}
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center font-bold text-xs">
            {user?.name?.charAt(0) || 'V'}
          </div>
        </div>
      </div>
    </header>
  );
}
