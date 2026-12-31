import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { MagnifyingGlassIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../../Components/Common/TablePagination';

export default function StudentsDirectory({ students = [] }) {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');

  const grades = useMemo(
    () => Array.from(new Set(students.map((s) => s.grade).filter(Boolean))),
    [students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((st) => {
      if (gradeFilter && st.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        String(st.name || '').toLowerCase().includes(q) ||
        String(st.national_id || '').toLowerCase().includes(q) ||
        String(st.guardian_name || '').toLowerCase().includes(q) ||
        String(st.parent_phone || '').toLowerCase().includes(q)
      );
    });
  }, [students, search, gradeFilter]);

  const pag = usePagination(filtered, 10);

  return (
    <AdminStaffLayout>
      <Head title="دليل الطلاب - حقيبة المساعد الإداري" />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">دليل طلاب المدرسة</h1>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              استعراض وبحث بيانات الطلاب والقبول والتواصل مع أولياء الأمور (قراءة فقط)
            </p>
          </div>
          <span className="px-3 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold font-mono">
            {filtered.length.toLocaleString('en-US')} طالب
          </span>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم الطالب، رقم الهوية، ولي الأمر، أو الجوال..."
              className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          >
            <option value="">كل الصفوف</option>
            {grades.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <UserGroupIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
              <p className="text-xs text-[#5A6577]">لا يوجد طلاب مطابقون للبحث.</p>
            </div>
          ) : (
            <>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                    <th className="py-2.5 px-3 font-semibold">اسم الطالب</th>
                    <th className="py-2.5 px-3 font-semibold">رقم الهوية</th>
                    <th className="py-2.5 px-3 font-semibold">الصف / الفصل</th>
                    <th className="py-2.5 px-3 font-semibold">ولي الأمر</th>
                    <th className="py-2.5 px-3 font-semibold">الجوال</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {pag.paginatedItems.map((st) => (
                    <tr key={st.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                      <td className="py-2.5 px-3 font-bold text-[#1A202C] dark:text-[#ECEFF4]">{st.name}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#4A5568] dark:text-[#9AA3AF]">{st.national_id || '—'}</td>
                      <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                        {st.grade || '—'} {st.classroom ? `• ${st.classroom}` : ''}
                      </td>
                      <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">{st.guardian_name || '—'}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#4A5568] dark:text-[#9AA3AF]">{st.parent_phone || '—'}</td>
                    </tr>
                  ))}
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
            </>
          )}
        </div>
      </div>
    </AdminStaffLayout>
  );
}
