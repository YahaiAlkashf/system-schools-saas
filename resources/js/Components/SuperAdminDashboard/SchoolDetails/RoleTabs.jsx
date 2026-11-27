const ROLE_TABS = [
  { key: 'principal', label: 'المدير' },
  { key: 'teacher', label: 'المعلمون' },
  { key: 'vice_principal', label: 'الوكلاء' },
  { key: 'counselor', label: 'المرشدون' },
  { key: 'admin_staff', label: 'الإداريون' },
  { key: 'student', label: 'الطلاب' },
];

export default function RoleTabs({ activeRole, onChange, roleCounts = {} }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      {ROLE_TABS.map((tab) => {
        const isActive = activeRole === tab.key;
        const count = roleCounts[tab.key] ?? 0;

        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              isActive
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-[#151f32] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-[#1a273f]'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[11px] font-mono ${
                isActive
                  ? 'bg-blue-500/50 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              ({count})
            </span>
          </button>
        );
      })}
    </div>
  );
}
