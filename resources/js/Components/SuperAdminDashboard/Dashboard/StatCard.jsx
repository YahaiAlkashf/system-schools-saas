export default function StatCard({ eyebrow, title, icon, iconBg, iconColor, value, suffix, footerBadge, footerHint }) {
  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 rounded-xl p-6 relative overflow-hidden transition-all hover:border-slate-300 dark:hover:border-slate-700">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{eyebrow}</span>
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h2>
        </div>
        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${iconBg} ${iconColor}`}>
          <span className="material-symbols-outlined text-[24px]">{icon}</span>
        </div>
      </div>
      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{value}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{suffix}</span>
      </div>
      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/60 flex items-center justify-between text-xs">
        <span className={`inline-flex items-center gap-1 border px-2 py-0.5 rounded-md font-medium ${footerBadge.className}`}>
          <span className="material-symbols-outlined text-[14px]">{footerBadge.icon}</span>
          <span>{footerBadge.label}</span>
        </span>
        <span className="text-slate-500">{footerHint}</span>
      </div>
    </div>
  );
}