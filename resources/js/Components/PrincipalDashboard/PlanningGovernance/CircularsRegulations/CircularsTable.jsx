import { CIRCULAR_CATEGORIES } from './circularsData';
import usePagination from '../../../../hooks/usePagination';
import TablePagination from '../../../Common/TablePagination';
import { ContentModalButton } from '../../../Common/ContentDetailModal';

export default function CircularsTable({
  items,
  loading,
  search,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  onCreateNew,
  onPreview,
  onEdit,
  onDelete,
  deletingId,
}) {
  const categories = ['الكل', ...CIRCULAR_CATEGORIES];
  const pag = usePagination(items, 10);

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            <span>التخطيط والحوكمة</span>
            <span className="material-symbols-outlined text-[14px]">chevron_left</span>
            <span className="text-[#1B5E4B] dark:text-[#7AC7AE] font-semibold">التعاميم واللوائح</span>
          </div>
          <h1 className="text-xl font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            سجل التعاميم واللوائح المدرسية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            إصدار وأرشفة التعاميم واللوائح التنظيمية بإرفاق نص مكتوب أو ملفات أو كليهما معاً
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>إنشاء تعميم جديد</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[#8A94A6] text-[18px] pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="بحث بالعنوان أو رقم التعميم..."
            className="w-full bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg pr-9 pl-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] placeholder-[#8A94A6] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            جاري تحميل سجل التعاميم واللوائح...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <span className="material-symbols-outlined text-[36px] text-[#9AA3AF]">gavel</span>
            <p className="text-sm font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
              لا توجد تعاميم أو لوائح مسجلة حالياً
            </p>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              اضغط على «إنشاء تعميم جديد» لإضافة تعميم بنص أو ملفات مرفقة.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-[#F7F8FA] dark:bg-[#22272C] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                    <th className="py-3 px-4 font-semibold">رقم التعميم</th>
                    <th className="py-3 px-4 font-semibold">العنوان والتصنيف</th>
                    <th className="py-3 px-4 font-semibold">الفئة المستهدفة</th>
                    <th className="py-3 px-4 font-semibold">المحتوى والمرفقات</th>
                    <th className="py-3 px-4 font-semibold">تاريخ الصدور</th>
                    <th className="py-3 px-4 font-semibold text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {pag.paginatedItems.map((item) => {
                    const hasText = Boolean(item.content && item.content.trim());
                    const filesCount = (item.attachments || []).length;
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]/60 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <span dir="ltr" className="font-mono font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                            {item.referenceNumber || '—'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col gap-1">
                            <span className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                              {item.title}
                            </span>
                            <span className="inline-flex w-fit items-center px-2 py-0.5 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[10.5px] font-medium text-[#5A6577] dark:text-[#9AA3AF]">
                              {item.category}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#4A5568] dark:text-[#CBD5E1]">
                          {item.targetAudience || '—'}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {hasText && (
                              <ContentModalButton
                                label="عرض التعميم"
                                title={item.title || 'نص التعميم'}
                                subtitle={[item.referenceNumber, item.category].filter(Boolean).join(' • ')}
                                content={item.content}
                                metadata={[
                                  { label: 'رقم التعميم', value: item.referenceNumber },
                                  { label: 'التصنيف', value: item.category },
                                  { label: 'الفئة المستهدفة', value: item.targetAudience },
                                  { label: 'تاريخ الصدور', value: item.issueDate },
                                ]}
                              />
                            )}
                            {filesCount > 0 && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#F3F5F7] dark:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB]">
                                <span className="material-symbols-outlined text-[13px]">attach_file</span>
                                <span>{filesCount} {filesCount === 1 ? 'ملف' : 'ملفات'}</span>
                              </span>
                            )}
                            {!hasText && filesCount === 0 && (
                              <span className="text-[11px] text-[#8A94A6]">—</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#5A6577] dark:text-[#9AA3AF]">
                          <span dir="ltr" className="font-mono">
                            {item.issueDate || '—'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onPreview(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] hover:bg-[#DCECE5] dark:hover:bg-[#274239] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[15px]">visibility</span>
                              <span>عرض</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1] text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[15px]">edit</span>
                              <span>تعديل</span>
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => onDelete(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] hover:border-[#FECACA] dark:hover:border-[#7F1D1D] text-[#B91C1C] dark:text-[#F87171] text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[15px]">delete</span>
                              <span>{deletingId === item.id ? 'جاري الحذف...' : 'حذف'}</span>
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
