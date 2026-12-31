import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

function buildPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('...');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('...');
  pages.push(total);

  return pages;
}

export default function TablePagination({
  page,
  totalPages,
  totalItems,
  perPage = 10,
  onPageChange,
  className = '',
}) {
  if (!totalItems || totalPages <= 1) return null;

  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalItems);
  const pages = buildPageNumbers(page, totalPages);

  return (
    <div
      dir="rtl"
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#171A1E] text-xs ${className}`}
    >
      <div className="text-[#5A6577] dark:text-[#9AA3AF] font-medium tabular-nums">
        عرض <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{from}</span>–
        <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{to}</span> من أصل{' '}
        <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{totalItems}</span> سجل
      </div>

      <div className="flex items-center gap-1 flex-wrap justify-center">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[#1A202C] dark:text-[#ECEFF4] font-semibold hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <ChevronRightIcon className="w-3.5 h-3.5" />
          <span>السابق</span>
        </button>

        {pages.map((p, idx) =>
          p === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 py-1 text-[#9AA3AF] select-none"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`min-w-[30px] h-[30px] px-2 rounded-lg font-bold tabular-nums transition ${
                p === page
                  ? 'bg-[#1B5E4B] text-white shadow-sm'
                  : 'border border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[#1A202C] dark:text-[#ECEFF4] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C]'
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[#1A202C] dark:text-[#ECEFF4] font-semibold hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <span>التالي</span>
          <ChevronLeftIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
