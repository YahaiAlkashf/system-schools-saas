import { useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useTheme } from '../../../Context/ThemeContext';
import { useTranslation } from '../../../hooks/useTranslation';
import LanguageSwitcher from '../../Common/LanguageSwitcher';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const { t, isEn } = useTranslation();
  const { props } = usePage();
  const user = props.auth?.user;
  const isDark = theme === 'dark';

  const [bellOpen, setBellOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(props.auth?.unreadNotificationsCount || 0);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    setUnreadCount(props.auth?.unreadNotificationsCount || 0);
  }, [props.auth?.unreadNotificationsCount]);

  const loadNotifications = async () => {
    try {
      const res = await axios.get('/super-admin/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unread_count || 0);
    } catch {
      // ignore
    }
  };

  const toggleBell = () => {
    const next = !bellOpen;
    setBellOpen(next);
    if (next) loadNotifications();
  };

  const handleNotificationClick = async (n) => {
    try {
      const res = await axios.post(`/super-admin/notifications/${n.id}/read`);
      setUnreadCount(res.data.unread_count || 0);
    } catch {
      // ignore
    }
    setBellOpen(false);
    router.visit(n.url || '/super-admin/contracts');
  };

  const handleMarkAllRead = async () => {
    await axios.post('/super-admin/notifications/mark-all-read');
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: new Date().toISOString() })));
  };

  const todayFormatted = new Intl.DateTimeFormat(isEn ? 'en-US' : 'ar-SA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-30 h-14 bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036] px-6 flex items-center justify-between gap-4 transition-colors duration-200">
      {/* Right side (RTL start): Academic Date */}
      <div className="flex items-center gap-2 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
        <span className="material-symbols-outlined text-[17px] text-[#1B5E4B] dark:text-[#7AC7AE]">calendar_today</span>
        <span className="font-medium">{todayFormatted}</span>
      </div>

      {/* Left side (end): Language Switch + Notifications Bell + Theme Switch + Super Admin Info */}
      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        <div className="relative">
          <button
            type="button"
            onClick={toggleBell}
            aria-label="الإشعارات"
            className="relative h-8 w-8 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#4A5568] dark:text-[#D1D5DB] flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute end-0 mt-2 w-80 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] shadow-xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 border-b border-[#E2E6EC] dark:border-[#2B3036]">
                <span className="text-xs font-bold">{t('common.notifications')} ({unreadCount})</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-bold text-[#1B5E4B] hover:underline"
                  >
                    {t('common.mark_all_read')}
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-[#2B3036]">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">{t('common.no_notifications')}</div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-right p-3 text-xs hover:bg-slate-50 dark:hover:bg-[#252A30] ${
                        !n.read_at ? 'bg-emerald-50/50 dark:bg-[#1F332C]/40 font-bold' : ''
                      }`}
                    >
                      <div className="text-slate-800 dark:text-slate-100">{n.title}</div>
                      <div className="mt-0.5 text-[10px] text-slate-400">{n.created_at}</div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? t('common.switch_to_light') : t('common.switch_to_dark')}
          aria-label={isDark ? t('common.light_mode') : t('common.dark_mode')}
          className="h-8 px-2.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#4A5568] dark:text-[#D1D5DB] flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px]">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
          <span className="hidden sm:inline">{isDark ? t('common.light_mode') : t('common.dark_mode')}</span>
        </button>

        <div className="h-5 w-px bg-[#E2E6EC] dark:bg-[#2B3036]" />

        <div className="flex items-center gap-2.5">
          <div className="flex flex-col text-end">
            <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] leading-tight">
              {user?.name || t('role.super_admin')}
            </span>
            <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] leading-tight">
              {t('role.central_admin')}
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center font-bold text-xs">
            {user?.name?.charAt(0) || 'م'}
          </div>
        </div>
      </div>
    </header>
  );
}
