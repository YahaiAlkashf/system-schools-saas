import { useState } from 'react';

export default function StaffDistributionChart({ distribution = [] }) {
  const [onlyActive, setOnlyActive] = useState(false);
  const maxCount = Math.max(1, ...distribution.map((d) => d.count || 0));
  const total = distribution.reduce((acc, d) => acc + (d.count || 0), 0);

  const visibleItems = onlyActive
    ? distribution.filter((d) => (d.count || 0) > 0)
    : distribution;

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E6E9EF] dark:border-[#2B3036] rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            توزيع منسوبي المدرسة حسب التصنيف الموحد
          </h2>
          <p className="text-[11.5px] text-[#64748B] dark:text-[#9AA3AF] mt-0.5">
            إجمالي المصنّفين بالرقم الموحد: <span className="font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{total}</span> منسوب
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#F4F6F8] dark:bg-[#14171A] p-1 border border-[#E6E9EF] dark:border-[#2B3036] text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setOnlyActive(false)}
            className={`px-3 py-1 rounded-lg transition-colors ${
              !onlyActive
                ? 'bg-white dark:bg-[#252A30] text-[#1B5E4B] dark:text-[#7AC7AE] shadow-xs'
                : 'text-[#64748B] dark:text-[#9AA3AF]'
            }`}
          >
            الكل ({distribution.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyActive(true)}
            className={`px-3 py-1 rounded-lg transition-colors ${
              onlyActive
                ? 'bg-white dark:bg-[#252A30] text-[#1B5E4B] dark:text-[#7AC7AE] shadow-xs'
                : 'text-[#64748B] dark:text-[#9AA3AF]'
            }`}
          >
            الفئات النشطة
          </button>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#64748B] dark:text-[#9AA3AF]">
          لا توجد فئات نشطة مسجلة حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3.5">
          {visibleItems.map((item) => {
            const count = item.count || 0;
            const barPct = count > 0 ? Math.max(8, Math.round((count / maxCount) * 100)) : 0;
            const sharePct = total > 0 ? Math.round((count / total) * 100) : 0;

            return (
              <div key={item.code} className="space-y-1.5 group">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-1.5 py-0.5 rounded-md bg-[#E9F4EF] dark:bg-[#1B3A30] text-[#1B5E4B] dark:text-[#7AC7AE] font-mono text-[10px] font-bold shrink-0">
                      {item.code}
                    </span>
                    <span className="text-[#334155] dark:text-[#CBD5E1] truncate font-medium" title={item.label}>
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                    {count > 0 && (
                      <span className="text-[10.5px] text-[#64748B] dark:text-[#9AA3AF]">{sharePct}%</span>
                    )}
                    <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{count}</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-[#F1F5F9] dark:bg-[#252A30] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E] group-hover:bg-[#144839] dark:group-hover:bg-[#38A886] transition-all duration-500"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
