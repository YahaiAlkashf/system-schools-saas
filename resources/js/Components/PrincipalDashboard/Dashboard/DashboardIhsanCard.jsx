import { Link } from '@inertiajs/react';
import { HeartIcon } from '@heroicons/react/24/outline';

export default function DashboardIhsanCard({ ihsan }) {
  if (!ihsan) return null;

  const hasActive = ihsan.active_campaigns_count > 0;
  const raised = Number(ihsan.total_raised || 0).toLocaleString('en-US');
  const target = Number(ihsan.total_target || 0).toLocaleString('en-US');
  const pct = Math.min(100, Math.max(0, ihsan.progress_percent || 0));

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#E9F4EF] dark:bg-[#1B3A30] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
            <HeartIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">منصة إحسان المدرسية</h3>
            <p className="text-[11px] text-[#64748B] dark:text-[#9AA3AF]">
              {hasActive ? `${ihsan.active_campaigns_count} حملة تكافل نشطة` : 'التكافل والعمل الخيري'}
            </p>
          </div>
        </div>
        {hasActive && (
          <span className="px-2.5 py-1 rounded-full bg-[#E9F4EF] dark:bg-[#1B3A30] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold tabular-nums">
            {pct}%
          </span>
        )}
      </div>

      {hasActive ? (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] truncate" title={ihsan.featured_title}>
            {ihsan.featured_title}
          </div>

          <div>
            <div className="h-2.5 w-full rounded-full bg-[#F1F5F9] dark:bg-[#252A30] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11.5px] tabular-nums">
              <span className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{raised} ر.س</span>
              <span className="text-[#64748B] dark:text-[#9AA3AF]">الهدف: {target} ر.س</span>
            </div>
          </div>

          <div className="text-[11px] text-[#64748B] dark:text-[#9AA3AF]">
            إجمالي المساهمات الموثّقة: <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{ihsan.donations_count}</span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#64748B] dark:text-[#9AA3AF] leading-6">
          لا توجد حملات تكافل نشطة حالياً. يمكنك إطلاق حملة جديدة ببطاقات QR وإيصالات رقمية فورية.
        </p>
      )}

      <Link
        href="/principal/ihsan"
        className="w-full inline-flex items-center justify-center px-3.5 py-2 rounded-xl border border-[#DCE2EA] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#349E7E] hover:text-[#1B5E4B] dark:hover:text-[#7AC7AE] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] transition-colors"
      >
        إدارة منصة إحسان
      </Link>
    </div>
  );
}
