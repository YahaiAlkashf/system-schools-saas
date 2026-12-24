import { useEffect, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useTranslation } from '../../hooks/useTranslation';

export default function NotificationBell({ fallbackUrl = '/dashboard' }) {
  const { t } = useTranslation();
  const { props } = usePage();
  const containerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(props.auth?.unreadNotificationsCount || 0);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    setUnreadCount(props.auth?.unreadNotificationsCount || 0);
  }, [props.auth?.unreadNotificationsCount]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unread_count || 0);
    } catch {
      // ignore network error
    } finally {
      setLoading(false);
    }
  };

  const toggleBell = () => {
    const next = !open;
    setOpen(next);
    if (next) loadNotifications();
  };

  const handleNotificationClick = async (item) => {
    if (!item.read_at) {
      try {
        const res = await axios.post(`/notifications/${item.id}/read`);
        setUnreadCount(res.data.unread_count || 0);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n))
        );
      } catch {
        // ignore
      }
    }
    setOpen(false);
    router.visit(item.url || fallbackUrl);
  };

  const handleMarkAllRead = async () => {
    try {
      await axios.post('/notifications/mark-all-read');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read_at: new Date().toISOString() })));
    } catch {
      // ignore
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleBell}
        aria-label="الإشعارات"
        title="الإشعارات"
        className="relative h-8 w-8 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#4A5568] dark:text-[#D1D5DB] flex items-center justify-center transition-colors cursor-pointer"
      >
        <span className="material-symbols-outlined text-[18px]">notifications</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 mt-2 w-80 sm:w-96 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              {t('common.notifications') || 'الإشعارات'} ({unreadCount})
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-[11px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
              >
                {t('common.mark_all_read') || 'تحديد الكل كمقروء'}
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#F1F5F9] dark:divide-[#2B3036]">
            {loading ? (
              <div className="p-5 text-center text-xs text-slate-400">جاري تحميل الإشعارات...</div>
            ) : notifications.length === 0 ? (
              <div className="p-5 text-center text-xs text-slate-400">
                {t('common.no_notifications') || 'لا توجد إشعارات حالياً'}
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleNotificationClick(n)}
                  className={`w-full text-right p-3 text-xs hover:bg-slate-50 dark:hover:bg-[#252A30] transition-colors cursor-pointer ${
                    !n.read_at ? 'bg-emerald-50/60 dark:bg-[#1F332C]/40' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className={`text-slate-800 dark:text-slate-100 leading-5 ${!n.read_at ? 'font-bold' : 'font-semibold'}`}>
                      {n.title}
                    </div>
                    {!n.read_at && (
                      <span className="w-2 h-2 rounded-full bg-[#1B5E4B] dark:bg-[#7AC7AE] shrink-0 mt-1.5" />
                    )}
                  </div>
                  {n.body && (
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {n.body}
                    </div>
                  )}
                  <div className="mt-1 text-[10px] text-slate-400">{n.created_at}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
