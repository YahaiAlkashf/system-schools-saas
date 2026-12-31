import { useMemo, useState } from 'react';
import { MagnifyingGlassIcon, PrinterIcon } from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function VpStudentsDirectory({ students = [] }) {
  const [search, setSearch] = useState('');
  const [classroomFilter, setClassroomFilter] = useState('all');

  const classrooms = useMemo(() => {
    const set = new Set(students.map((s) => s.classroom).filter(Boolean));
    return Array.from(set).sort();
  }, [students]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (classroomFilter !== 'all' && s.classroom !== classroomFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.national_id || '').includes(q) ||
        (s.guardian_name || '').toLowerCase().includes(q) ||
        (s.parent_phone || '').includes(q)
      );
    });
  }, [students, search, classroomFilter]);

  const pag = usePagination(filtered, 10);

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            دليل الطلاب ({students.length})
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            البحث في بيانات الطلاب والفصول وأرقام أولياء الأمور والحالة الصحية والنقل المدرسي.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1F3A5F] text-white text-xs font-semibold cursor-pointer"
        >
          <PrinterIcon className="w-4 h-4" />
          <span>طباعة الكشف</span>
        </button>
      </div>

      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم الطالب أو الهوية أو جوال ولي الأمر..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>

        <select
          value={classroomFilter}
          onChange={(e) => setClassroomFilter(e.target.value)}
          className="py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
        >
          <option value="all">جميع الفصول ({students.length})</option>
          {classrooms.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] text-[#5A6577] dark:text-[#9AA3AF] border-b border-[#E2E6EC] dark:border-[#2B3036] font-bold">
                <th className="py-3 px-4">الطالب</th>
                <th className="py-3 px-4">الصف / الفصل</th>
                <th className="py-3 px-4">ولي الأمر والجوال</th>
                <th className="py-3 px-4">الحالة الصحية</th>
                <th className="py-3 px-4">النقل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#7A869A]">
                    لا توجد بيانات طلاب مطابقة.
                  </td>
                </tr>
              ) : (
                pag.paginatedItems.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{s.name}</div>
                      {s.national_id && (
                        <div className="text-[11px] text-[#5A6577] font-mono">{s.national_id}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">{s.classroom || '—'}</div>
                      <div className="text-[11px] text-[#5A6577]">{s.grade || ''}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                        {s.guardian_name || '—'}
                      </div>
                      <div className="text-[11px] font-mono text-[#5A6577]">{s.parent_phone || '—'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          s.health_status && s.health_status !== 'سليم'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-[#EEF5F2] text-[#1B5E4B]'
                        }`}
                      >
                        {s.health_status || 'سليم'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#4A5568] dark:text-[#CBD5E1]">
                      {s.transport_type || '—'}
                    </td>
                  </tr>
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
          className="no-print"
        />
      </div>
    </div>
  );
}
