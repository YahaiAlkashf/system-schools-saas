export default function SchoolsHeader({ onOpenAddModal }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <span>إدارة النظام</span>
          <span className="material-symbols-outlined text-[14px]">chevron_left</span>
          <span className="text-blue-400 font-medium">المدارس</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">إدارة المدارس</h1>
      </div>
      <div className="flex items-center gap-3">
        {/* Excel Export */}
        <a
          href="/super-admin/schools/export"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-[#151f32] hover:bg-slate-100 dark:hover:bg-[#1a273f] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#1f293d] text-sm font-medium transition-colors shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px] text-emerald-500 dark:text-emerald-400">table_view</span>
          <span>تصدير الكشف (Excel)</span>
        </a>
        {/* Add School Main Action */}
        <button
          onClick={onOpenAddModal}
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[19px]">add</span>
          <span>إضافة مدرسة جديدة</span>
        </button>
      </div>
    </div>
  );
}
