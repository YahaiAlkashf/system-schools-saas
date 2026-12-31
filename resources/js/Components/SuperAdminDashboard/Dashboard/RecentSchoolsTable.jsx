import { Link } from '@inertiajs/react';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import TableRow from './TableRow';

export default function RecentSchoolsTable({
  schools = [],
  loading = false,
  totalSchools = 0,
  onRefresh = () => {},
}) {
  const pag = usePagination(schools, 10);
  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden transition-colors">
      <div className="px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#1B5E4B] dark:text-[#7AC7AE] text-[20px]">history_edu</span>
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">أحدث المدارس المنضمة للمنصة</h3>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          title="تحديث البيانات"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[11px] font-semibold text-[#4A5568] dark:text-[#CBD5E1] transition-colors cursor-pointer"
        >
          <span className={`material-symbols-outlined text-[15px] ${loading ? 'animate-spin' : ''}`}>sync</span>
          <span>تحديث</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-[#F7F8FA] dark:bg-[#14171A] text-[#5A6577] dark:text-[#9AA3AF] text-xs border-b border-[#E2E6EC] dark:border-[#2B3036] font-semibold">
              <th className="py-3 px-5">المدرسة والرمز التعريفي</th>
              <th className="py-3 px-5 text-center">الكادر التعليمي</th>
              <th className="py-3 px-5 text-center">إجمالي الحسابات</th>
              <th className="py-3 px-5 text-center">الحالة التشغيلية</th>
              <th className="py-3 px-5">تاريخ الانضمام</th>
              <th className="py-3 px-5 text-center">إجراءات سريعة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] text-xs text-[#1A202C] dark:text-[#ECEFF4]">
            {loading && schools.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#7A869A]">
                  <div className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                    <span>جارٍ تحميل المدارس...</span>
                  </div>
                </td>
              </tr>
            ) : schools.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-[#7A869A]">
                  <span className="material-symbols-outlined text-[34px] text-[#CBD5E1] dark:text-[#3A414A] block mb-1">domain_disabled</span>
                  <p className="font-semibold text-sm text-[#4A5568] dark:text-[#CBD5E1]">لا توجد مدارس مسجلة بعد</p>
                  <p className="text-xs text-[#7A869A] mt-0.5">اضغط على «إضافة مدرسة جديدة» بالأعلى لتسجيل أول مدرسة</p>
                </td>
              </tr>
            ) : (
              pag.paginatedItems.map((school) => (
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

      <TablePagination
        page={pag.page}
        totalPages={pag.totalPages}
        totalItems={pag.totalItems}
        perPage={pag.perPage}
        onPageChange={pag.setPage}
      />

      <div className="px-5 py-3 bg-[#F7F8FA] dark:bg-[#14171A] border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between text-xs text-[#5A6577] dark:text-[#9AA3AF]">
        <span>عرض {schools.length} من أصل {totalSchools} مدرسة مسجلة</span>
        <Link
          href="/super-admin/schools"
          className="inline-flex items-center gap-1 text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline font-semibold transition-colors"
        >
          <span>الانتقال إلى سجل المدارس الكامل</span>
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        </Link>
      </div>
    </div>
  );
}
