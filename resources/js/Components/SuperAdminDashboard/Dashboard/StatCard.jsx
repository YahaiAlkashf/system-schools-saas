export default function StatCard({ eyebrow, title, icon, iconBg, iconColor, value, suffix, footerBadge, footerHint }) {
  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-lg p-5 relative overflow-hidden transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">{eyebrow}</span>
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{title}</h2>
        </div>
        <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}>
          <span className="material-symbols-outlined text-[21px]">{icon}</span>
        </div>
      </div>

      <div className="mt-3.5 flex items-baseline gap-2.5">
        <span className="text-3xl font-extrabold text-[#1A202C] dark:text-[#ECEFF4] tracking-tight font-mono">
          {value}
        </span>
        <span className="text-xs text-[#5A6577] dark:text-[#9AA3AF] font-medium">{suffix}</span>
      </div>

      <div className="mt-4 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between text-xs">
        <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded-md font-semibold text-[11px] ${footerBadge.className}`}>
          <span className="material-symbols-outlined text-[14px]">{footerBadge.icon}</span>
          <span>{footerBadge.label}</span>
        </span>
        <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{footerHint}</span>
      </div>
    </div>
  );
}
