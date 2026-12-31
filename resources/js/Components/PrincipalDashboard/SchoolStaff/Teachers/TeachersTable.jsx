import TeacherTableRow from './TeacherTableRow';
import usePagination from '../../../../hooks/usePagination';
import TablePagination from '../../../Common/TablePagination';

export default function TeachersTable({ items, totalCount, onEdit, onDelete }) {
  const pag = usePagination(items, 10);
  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead className="bg-[#F7F8FA] dark:bg-[#22272C] text-[#5A6577] dark:text-[#9AA3AF] text-xs font-semibold border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <tr>
              <th className="py-3.5 px-4">المعلم والرتبة</th>
              <th className="py-3.5 px-4">الهوية / الرقم الوظيفي</th>
              <th className="py-3.5 px-4">المادة والنصاب</th>
              <th className="py-3.5 px-4">الرخصة والمؤهل</th>
              <th className="py-3.5 px-4">البريد والجوال</th>
              <th className="py-3.5 px-4 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] text-xs text-[#1A202C] dark:text-[#ECEFF4]">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[#5A6577] dark:text-[#9AA3AF]">
                  لا يوجد معلمون مسجلون حالياً
                </td>
              </tr>
            ) : (
              pag.paginatedItems.map((item) => (
                <TeacherTableRow
                  key={item.id}
                  item={item}
                  onEdit={onEdit}
                  onDelete={onDelete}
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
      <div className="bg-[#F7F8FA] dark:bg-[#22272C] px-5 py-3 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between text-xs text-[#5A6577] dark:text-[#9AA3AF]">
        <span>عرض {items.length} من أصل {totalCount} معلم</span>
      </div>
    </div>
  );
}
