import { Link } from '@inertiajs/react';

export default function SchoolDetailsHeader({ school, activeRole, onOpenAddModal }) {
  const isStudentTab = activeRole === 'student';
  const exportUrl = isStudentTab
    ? `/super-admin/schools/${school.id}/students/export`
    : `/super-admin/schools/${school.id}/users/export${activeRole ? `?role=${activeRole}` : ''}`;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <Link href="/super-admin/dashboard" className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            إدارة النظام
          </Link>
          <span className="material-symbols-outlined text-[14px]">chevron_left</span>
          <Link href="/super-admin/schools" className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            المدارس
          </Link>
          <span className="material-symbols-outlined text-[14px]">chevron_left</span>
          <span className="text-blue-500 dark:text-[#1B5E4B] dark:text-[#7AC7AE] font-medium">{school.name}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">تفاصيل المدرسة</h1>
          <span className="text-sm text-slate-500 dark:text-slate-300 font-medium">• {school.name}</span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
              school.is_active
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${school.is_active ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-amber-500 dark:bg-amber-400'}`} />
            <span>{school.statusLabel || (school.is_active ? 'نشطة' : 'معلقة')}</span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/super-admin/schools"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-[#1C2024] hover:bg-slate-100 dark:hover:bg-[#252A30] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#2B3036] text-sm font-medium transition-colors shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          <span>العودة إلى المدارس</span>
        </Link>

        <a
          href={exportUrl}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-[#1C2024] hover:bg-slate-100 dark:hover:bg-[#252A30] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#2B3036] text-sm font-medium transition-colors shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px] text-emerald-500 dark:text-emerald-400">table_view</span>
          <span>تصدير الكشف (Excel)</span>
        </a>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] dark:hover:bg-[#24735B] text-white text-sm font-semibold shadow-xs transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[19px]">add</span>
          <span>{isStudentTab ? '+ إضافة طالب جديد' : '+ إضافة حساب جديد'}</span>
        </button>
      </div>
    </div>
  );
}
