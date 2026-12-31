import { useMemo } from 'react';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function SavedAssignmentsList({
  records,
  counts,
  templates,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onOpenRecord,
  onDeleteRecord,
  deletingId,
}) {
  const templatesMap = useMemo(() => {
    const map = {};
    templates.forEach((tpl) => {
      map[tpl.id] = tpl;
    });
    return map;
  }, [templates]);

  const statusTabs = [
    { key: '', label: 'الكل', count: counts.all },
    { key: 'issued', label: 'معتمد', count: counts.issued },
    { key: 'draft', label: 'مسودة', count: counts.draft },
  ];
  const pag = usePagination(records, 10);

  return (
    <div className="space-y-4">
      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key || 'all'}
                type="button"
                onClick={() => onStatusFilterChange(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#5A6577] dark:text-[#9AA3AF]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[#8A94A6] text-[18px] pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="بحث باسم المكلف أو رقم السجل المدني..."
            className="w-full bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg pr-9 pl-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] placeholder-[#8A94A6] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            جاري تحميل سجل التكليفات المحفوظة...
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <span className="material-symbols-outlined text-[36px] text-[#9AA3AF]">folder_open</span>
            <p className="text-sm font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
              لا توجد تكليفات محفوظة حتى الآن
            </p>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              اختر إحدى مسودات التكليف من تبويب «نماذج التكليف» ثم احفظها كمسودة أو اعتمدها لتظهر هنا.
            </p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#F7F8FA] dark:bg-[#22272C] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                  <th className="py-3 px-4 font-semibold">اسم المكلف</th>
                  <th className="py-3 px-4 font-semibold">السجل المدني</th>
                  <th className="py-3 px-4 font-semibold">مسودة التكليف</th>
                  <th className="py-3 px-4 font-semibold">تاريخ القرار</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                  <th className="py-3 px-4 font-semibold text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {pag.paginatedItems.map((record) => {
                  const tpl = templatesMap[record.template_key];
                  const isIssued = record.status === 'issued';
                  return (
                    <tr
                      key={record.id}
                      className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                        {record.assignee_name || (
                          <span className="text-[#8A94A6] font-normal">بدون اسم (مسودة)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#4A5568] dark:text-[#CBD5E1]">
                        <span dir="ltr" className="font-mono">
                          {record.national_id || '—'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-[#1A202C] dark:text-[#ECEFF4]">
                            {tpl?.title || record.template_key}
                          </span>
                          {tpl?.category && (
                            <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                              {tpl.category}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#4A5568] dark:text-[#CBD5E1]">
                        <span dir="ltr" className="font-mono">
                          {record.issue_date || '—'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {isIssued ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1B5E4B] dark:bg-[#7AC7AE]" />
                            معتمد
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3C7] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] dark:bg-[#FCD34D]" />
                            مسودة
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenRecord(record)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] hover:bg-[#DCECE5] dark:hover:bg-[#274239] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[15px]">edit_document</span>
                            <span>فتح / طباعة</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === record.id}
                            onClick={() => onDeleteRecord(record)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] hover:border-[#FECACA] dark:hover:border-[#7F1D1D] text-[#B91C1C] dark:text-[#F87171] text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                            <span>{deletingId === record.id ? 'جاري الحذف...' : 'حذف'}</span>
                          </button>
                        </div>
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
