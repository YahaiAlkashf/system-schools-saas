import { useMemo, useState } from 'react';
import { MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

const HEALTHY_VALUES = ['', 'سليم', 'جيدة', 'طبيعي', 'سليم ولله الحمد'];

export default function CounselorStudentsDirectory({ students = [] }) {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [onlyHealthAlerts, setOnlyHealthAlerts] = useState(false);

  const grades = useMemo(
    () => Array.from(new Set(students.map((s) => s.grade).filter(Boolean))),
    [students]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((st) => {
      if (gradeFilter && st.grade !== gradeFilter) return false;
      if (onlyHealthAlerts && HEALTHY_VALUES.includes(String(st.health_status || '').trim())) {
        return false;
      }
      if (!q) return true;
      return (
        String(st.name || '').toLowerCase().includes(q) ||
        String(st.national_id || '').toLowerCase().includes(q) ||
        String(st.guardian_name || '').toLowerCase().includes(q) ||
        String(st.parent_phone || '').toLowerCase().includes(q) ||
        String(st.health_status || '').toLowerCase().includes(q)
      );
    });
  }, [students, search, gradeFilter, onlyHealthAlerts]);

  const pag = usePagination(filtered, 10);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">دليل الطلاب والحالات الصحية</h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            استعراض بيانات الطلاب وأولياء الأمور وأرقام الطوارئ والملاحظات الصحية (قراءة وبحث)
          </p>
        </div>
        <span className="px-3 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold font-mono">
          {filtered.length.toLocaleString('en-US')} / {students.length.toLocaleString('en-US')} طالب
        </span>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3 flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم الطالب، الهوية، ولي الأمر، الجوال، أو الحالة الصحية..."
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
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={onlyHealthAlerts}
            onChange={(e) => setOnlyHealthAlerts(e.target.checked)}
            className="rounded text-[#1B5E4B]"
          />
          <span>حالات صحية فقط</span>
        </label>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <UsersIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
            <p className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">لا يوجد طلاب مطابقون للبحث.</p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                  <th className="py-2.5 px-3 font-semibold">اسم الطالب</th>
                  <th className="py-2.5 px-3 font-semibold">الصف / الفصل</th>
                  <th className="py-2.5 px-3 font-semibold">ولي الأمر</th>
                  <th className="py-2.5 px-3 font-semibold">جوال ولي الأمر / الطوارئ</th>
                  <th className="py-2.5 px-3 font-semibold">الحالة الصحية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {pag.paginatedItems.map((st) => {
                  const hasAlert = !HEALTHY_VALUES.includes(String(st.health_status || '').trim());
                  return (
                    <tr key={st.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                      <td className="py-2.5 px-3 font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                        <div>{st.name}</div>
                        {st.national_id && (
                          <div className="text-[10.5px] font-mono text-[#7A869A]">{st.national_id}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                        {st.grade || '—'} {st.classroom ? `• ${st.classroom}` : ''}
                      </td>
                      <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                        {st.guardian_name || '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#4A5568] dark:text-[#9AA3AF]">
                        <div>{st.parent_phone || '—'}</div>
                        {st.emergency_phone && (
                          <div className="text-[10px] text-[#B45309] dark:text-[#FCD34D]">طوارئ: {st.emergency_phone}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                            hasAlert
                              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]'
                              : 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                          }`}
                        >
                          {st.health_status || 'سليم'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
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
  );
}
