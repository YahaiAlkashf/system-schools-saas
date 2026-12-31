import { useMemo, useState } from 'react';
import { MagnifyingGlassIcon, PaperAirplaneIcon, PrinterIcon } from '@heroicons/react/24/outline';
import SendAbsenceInquiryModal from '../AbsenceInquiries/SendAbsenceInquiryModal';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function VpTeachersDirectory({ teachers = [] }) {
  const [search, setSearch] = useState('');
  const [inquiryTeacher, setInquiryTeacher] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.subject || '').toLowerCase().includes(q) ||
        (t.phone || '').includes(q) ||
        (t.job_number || '').toLowerCase().includes(q)
    );
  }, [teachers, search]);

  const pag = usePagination(filtered, 10);

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            دليل المعلمين ({teachers.length})
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            استعراض بيانات المعلمين والتخصصات والأنصبة الأسبوعية وأرقام التواصل.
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

      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
        <div className="relative max-w-md">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو المادة أو الجوال..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] text-[#5A6577] dark:text-[#9AA3AF] border-b border-[#E2E6EC] dark:border-[#2B3036] font-bold">
                <th className="py-3 px-4">المعلم</th>
                <th className="py-3 px-4">المادة / التخصص</th>
                <th className="py-3 px-4">الرتبة</th>
                <th className="py-3 px-4">النصاب الأسبوعي</th>
                <th className="py-3 px-4">الجوال</th>
                <th className="no-print py-3 px-4 text-center">استفسار الغياب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#7A869A]">
                    لا توجد بيانات معلمين مطابقة.
                  </td>
                </tr>
              ) : (
                pag.paginatedItems.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{t.name}</div>
                      <div className="text-[11px] text-[#5A6577] font-mono">{t.email}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                      {t.subject || t.specialty || '—'}
                    </td>
                    <td className="py-3 px-4 text-[#4A5568] dark:text-[#CBD5E1]">
                      {t.rank_level || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#1F3A5F] dark:text-[#93C5FD]">
                      {t.weekly_quota} حصة
                    </td>
                    <td className="py-3 px-4 font-mono text-[#4A5568] dark:text-[#CBD5E1]">
                      {t.phone || '—'}
                    </td>
                    <td className="no-print py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setInquiryTeacher(t)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 hover:bg-amber-100 text-[11px] font-bold cursor-pointer"
                      >
                        <PaperAirplaneIcon className="w-3.5 h-3.5" />
                        <span>استفسار غياب</span>
                      </button>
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

      <SendAbsenceInquiryModal
        open={Boolean(inquiryTeacher)}
        onClose={() => setInquiryTeacher(null)}
        teacher={inquiryTeacher}
      />
    </div>
  );
}
