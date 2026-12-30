export default function StaffDistributionChart({ distribution = [] }) {
  const maxCount = Math.max(1, ...distribution.map((d) => d.count || 0));
  const total = distribution.reduce((acc, d) => acc + (d.count || 0), 0);

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            توزيع منسوبي المدرسة حسب التصنيف الموحد (12 فئة)
          </h2>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            إجمالي المنسوبين المصنّفين بالرقم الموحد: {total}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold">
          12 فئة
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
        {distribution.map((item) => {
          const pct = Math.round(((item.count || 0) / maxCount) * 100);
          return (
            <div key={item.code} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="px-1.5 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-mono text-[10px] font-extrabold shrink-0">
                    {item.code}
                  </span>
                  <span className="text-[#374151] dark:text-[#D1D5DB] truncate">{item.label}</span>
                </div>
                <span className="font-mono font-bold text-[#1A202C] dark:text-[#ECEFF4] shrink-0">{item.count}</span>
              </div>
              <div className="h-1.5 w-full bg-[#F1F5F9] dark:bg-[#252A30] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E] transition-all duration-300"
                  style={{ width: `${item.count > 0 ? Math.max(8, pct) : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
