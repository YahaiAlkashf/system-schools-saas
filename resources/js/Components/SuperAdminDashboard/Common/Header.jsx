import { useTheme } from '../../../Context/ThemeContext';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 h-16 bg-white/80 dark:bg-[#0b0f19]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 z-40 flex items-center justify-between px-8 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
        <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">لوحة القيادة المركزية</h1>
        <span className="text-xs text-slate-400">|</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">إدارة النظام المركزية (Super Admin)</span>
      </div>

      <div className="flex items-center gap-5">
        <div className="relative w-72">
          <span className="material-symbols-outlined text-[18px] text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
          <input type="text" placeholder="بحث عن مدرسة، رخصة، نطاق..." className="w-full bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg pr-9 pl-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors" />
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800" />

        <div className="flex items-center gap-2">
          <button type="button" title="التنبيهات" className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center relative transition-colors">
            <span className="material-symbols-outlined text-[19px]">notifications</span>
            <span className="absolute top-2 left-2 w-2 h-2 bg-blue-500 rounded-full" />
          </button>

          <button type="button" onClick={toggleTheme} title={isDark ? 'الوضع النهاري' : 'الوضع الليلي'} className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors">
            <span className="material-symbols-outlined text-[19px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 pr-2">
          <div className="flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">مدير المنصة العام</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">Super Admin</span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">م</div>
        </div>
      </div>
    </header>
  );
}