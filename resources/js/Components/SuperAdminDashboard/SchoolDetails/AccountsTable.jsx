import AccountTableRow from './AccountTableRow';

const ROLE_SINGULAR_LABELS = {
  principal: 'مديراً مسجلاً',
  teacher: 'معلماً مسجلاً',
  vice_principal: 'وكيلاً مسجلاً',
  counselor: 'مرشداً مسجلاً',
  admin_staff: 'إدارياً مسجلاً',
};

export default function AccountsTable({
  users = [],
  pagination = {},
  activeRole = 'teacher',
  loading = false,
  onPageChange,
  onEdit,
  onDelete,
}) {
  const { current_page = 1, last_page = 1, total = 0, from = 0, to = 0 } = pagination;
  const showSubjectColumn = activeRole === 'teacher';
  const colSpan = showSubjectColumn ? 6 : 5;
  const unitLabel = ROLE_SINGULAR_LABELS[activeRole] || 'حساباً مسجلاً';

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-[#2B3036] rounded-xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-[#0e1526] border-b border-slate-200 dark:border-[#2B3036] text-slate-500 dark:text-slate-400 text-xs font-semibold">
              <th className="py-4 px-6">الاسم</th>
              {showSubjectColumn && <th className="py-4 px-6">المادة الدراسية</th>}
              <th className="py-4 px-6">البريد الإلكتروني</th>
              <th className="py-4 px-6">رقم الهاتف</th>
              <th className="py-4 px-6">الحالة</th>
              <th className="py-4 px-6 text-left">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#1a2438] text-sm text-slate-700 dark:text-slate-300">
            {loading && users.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="py-12 text-center text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[24px] animate-spin">progress_activity</span>
                    <span>جارٍ تحميل الحسابات...</span>
                  </div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="py-14 text-center text-slate-400">
                  <span className="material-symbols-outlined text-[40px] text-slate-300 dark:text-slate-600 block mb-2">person_off</span>
                  <p className="font-bold text-base text-slate-700 dark:text-slate-300">لا توجد حسابات مسجلة في هذه الفئة</p>
                  <p className="text-xs text-slate-500 mt-1">اضغط على زر "+ إضافة حساب جديد" لإضافة أول منسوب</p>
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <AccountTableRow
                  key={user.id}
                  user={user}
                  showSubjectColumn={showSubjectColumn}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Clean Pagination Footer */}
      <div className="px-6 py-4 border-t border-slate-200 dark:border-[#2B3036] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-transparent">
        <div>
          <span>عرض </span>
          <span className="font-semibold text-slate-900 dark:text-slate-200">{from || 0} إلى {to || 0}</span>
          <span> من أصل </span>
          <span className="font-semibold text-slate-900 dark:text-slate-200">{total}</span>
          <span> {unitLabel}</span>
        </div>

        {last_page > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={current_page <= 1}
              onClick={() => onPageChange(current_page - 1)}
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#252A30] transition-colors disabled:opacity-40 cursor-pointer"
            >
              السابق
            </button>

            {Array.from({ length: last_page }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  current_page === page
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#252A30]'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={current_page >= last_page}
              onClick={() => onPageChange(current_page + 1)}
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#252A30] transition-colors disabled:opacity-40 cursor-pointer"
            >
              التالي
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
