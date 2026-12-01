import { Link } from '@inertiajs/react';
import { HeartIcon } from '@heroicons/react/24/outline';

export default function DashboardIhsanCard({ ihsan }) {
  if (!ihsan) return null;

  const hasActive = ihsan.active_campaigns_count > 0;
  const raised = Number(ihsan.total_raised || 0).toLocaleString('en-US');
  const target = Number(ihsan.total_target || 0).toLocaleString('en-US');

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
          <HeartIcon className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              منصة إحسان المدرسية
            </h3>
            {hasActive && (
              <span className="px-2 py-0.5 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[10.5px] font-bold">
                {ihsan.active_campaigns_count} حملة نشطة
              </span>
            )}
          </div>

          {hasActive ? (
            <div className="mt-1.5 space-y-1.5">
              <div className="text-xs text-[#5A6577] dark:text-[#9AA3AF] truncate">
                {ihsan.featured_title} • تم جمع{' '}
                <span className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{raised} ر.س</span>{' '}
                من أصل {target} ر.س ({ihsan.donations_count} مساهمة)
              </div>
              <div className="w-full max-w-md h-2 rounded-full bg-[#EEF2F7] dark:bg-[#2B3036] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E] transition-all"
                  style={{ width: `${ihsan.progress_percent}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              لا توجد حملات تكافل نشطة حالياً. يمكنك إطلاق حملة جديدة ببطاقات QR وإيصالات فورية.
            </p>
          )}
        </div>
      </div>

      <Link
        href="/principal/ihsan"
        className="shrink-0 inline-flex items-center justify-center px-3.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] hover:border-[#1B5E4B] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] transition-colors self-start sm:self-center"
      >
        إدارة منصة إحسان
      </Link>
    </div>
  );
}
