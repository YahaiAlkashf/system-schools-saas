import usePagination from '../../../../hooks/usePagination';
import TablePagination from '../../../Common/TablePagination';

export default function PlansTable({
  plans,
  counts,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onCreateNew,
  onEditPlan,
  onDuplicatePlan,
  onDeletePlan,
  deletingId,
  openingId,
}) {
  const statusTabs = [
    { key: '', label: 'الكل', count: counts.all },
    { key: 'approved', label: 'معتمدة', count: counts.approved },
    { key: 'draft', label: 'مسودة', count: counts.draft },
  ];
  const pag = usePagination(plans, 10);

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            <span>التخطيط والحوكمة</span>
            <span className="material-symbols-outlined text-[14px]">chevron_left</span>
            <span className="text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">الخطة التشغيلية</span>
          </div>
          <h1 className="text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            سجل الخطط التشغيلية السنوية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            إدارة وإعداد الخطط التشغيلية للمدرسة لكل عام دراسي مع المعاينة الفورية والطباعة والتحميل بصيغة PDF أو Word
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>إضافة خطة تشغيلية جديدة</span>
        </button>
      </div>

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
            placeholder="بحث بالعام الدراسي أو عنوان الخطة..."
            className="w-full bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg pr-9 pl-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] placeholder-[#8A94A6] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
          />
        </div>
      </div>

      {/* Plans Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            جاري تحميل الخطط التشغيلية...
          </div>
        ) : plans.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <span className="material-symbols-outlined text-[36px] text-[#9AA3AF]">event_note</span>
            <p className="text-sm font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
              لا توجد خطط تشغيلية محفوظة حالياً
            </p>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              اضغط على «إضافة خطة تشغيلية جديدة» لإنشاء مسودة خطة جديدة مع استيراد معلمي المدرسة تلقائياً.
            </p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#F7F8FA] dark:bg-[#22272C] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                  <th className="py-3 px-4 font-semibold">العام الدراسي</th>
                  <th className="py-3 px-4 font-semibold">عنوان الخطة</th>
                  <th className="py-3 px-4 font-semibold">مدير المدرسة</th>
                  <th className="py-3 px-4 font-semibold">الأهداف والبرامج</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                  <th className="py-3 px-4 font-semibold">آخر تحديث</th>
                  <th className="py-3 px-4 font-semibold text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {pag.paginatedItems.map((plan) => {
                  const isApproved = plan.status === 'approved';
                  return (
                    <tr
                      key={plan.id}
                      className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-bold font-mono">
                          {plan.academicYear}هـ
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                        {plan.title}
                      </td>
                      <td className="py-3.5 px-4 text-[#4A5568] dark:text-[#CBD5E1]">
                        {plan.principalName || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-[#4A5568] dark:text-[#CBD5E1]">
                        {plan.goalsCount ?? 0} أهداف • {plan.programsCount ?? 0} برامج
                      </td>
                      <td className="py-3.5 px-4">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#1B5E4B] dark:bg-[#7AC7AE]" />
                            معتمدة
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3C7] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] dark:bg-[#FCD34D]" />
                            مسودة
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#5A6577] dark:text-[#9AA3AF]">
                        <span dir="ltr" className="font-mono">
                          {plan.updatedAt || '—'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={openingId === plan.id}
                            onClick={() => onEditPlan(plan)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] hover:bg-[#DCECE5] dark:hover:bg-[#274239] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-[15px]">edit_document</span>
                            <span>{openingId === plan.id ? 'جاري الفتح...' : 'فتح وتعديل'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={openingId === plan.id}
                            onClick={() => onDuplicatePlan(plan)}
                            title="نسخ الخطة لعام جديد"
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1] text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-[15px]">content_copy</span>
                            <span>نسخ</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === plan.id}
                            onClick={() => onDeletePlan(plan)}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] hover:border-[#FECACA] dark:hover:border-[#7F1D1D] text-[#B91C1C] dark:text-[#F87171] text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                            <span>{deletingId === plan.id ? 'جاري الحذف...' : 'حذف'}</span>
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
