import { Link } from '@inertiajs/react';
import TableRow from './TableRow';

export default function RecentSchoolsTable({
  schools = [],
  loading = false,
  totalSchools = 0,
  onRefresh = () => {},
}) {
  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 rounded-xl overflow-hidden shadow-sm transition-colors">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-[20px]">history_edu</span>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">أحدث المدارس المنضمة للمنصة</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            title="تحديث البيانات"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span className={`material-symbols-outlined text-[18px] ${loading ? 'animate-spin' : ''}`}>sync</span>
          </button>
          <span className="text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 px-2.5 py-1 rounded-md">
            تحديث آني عبر Axios
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-[#0e1424] text-slate-600 dark:text-slate-400 text-xs border-b border-slate-200 dark:border-slate-800 font-semibold">
              <th className="py-3.5 px-5">المدرسة والرمز التعريفي</th>
              <th className="py-3.5 px-5 text-center">الكادر التعليمي</th>
              <th className="py-3.5 px-5 text-center">إجمالي الحسابات</th>
              <th className="py-3.5 px-5 text-center">الحالة التشغيلية</th>
              <th className="py-3.5 px-5">تاريخ الانضمام</th>
              <th className="py-3.5 px-5 text-center">إجراءات سريعة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-200">
            {loading && schools.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                    <span>جارٍ تحميل المدارس...</span>
                  </div>
                </td>
              </tr>
            ) : schools.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  <span className="material-symbols-outlined text-[36px] text-slate-300 dark:text-slate-600 block mb-1">domain_disabled</span>
                  <p className="font-medium text-sm text-slate-600 dark:text-slate-400">لا توجد مدارس مسجلة بعد</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">اضغط على "إضافة مدرسة جديدة" بالأعلى لتسجيل أول مدرسة</p>
                </td>
              </tr>
            ) : (
              schools.map((school) => (
                <TableRow
                  key={school.id}
                  school={school}
                  onStatusChanged={onRefresh}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-slate-50 dark:bg-[#0e1424] border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>عرض {schools.length} من أصل {totalSchools} مدرسة مسجلة</span>
        <Link href="/super-admin/schools" className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold transition-colors">
          <span>الانتقال إلى سجل المدارس الكامل</span>
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        </Link>
      </div>
    </div>
  );
}
