import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../../Components/Common/TablePagination';

export default function StaffDirectory({ staff = [] }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return staff;
    return staff.filter(
      (u) =>
        String(u.name || '').toLowerCase().includes(q) ||
        String(u.phone || '').toLowerCase().includes(q) ||
        String(u.specialty || '').toLowerCase().includes(q) ||
        String(u.job_number || '').toLowerCase().includes(q)
    );
  }, [staff, search]);

  const pag = usePagination(filtered, 10);

  return (
    <AdminStaffLayout>
      <Head title="دليل المنسوبين - حقيبة المساعد الإداري" />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">دليل منسوبي المدرسة</h1>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              استعراض وبحث بيانات المنسوبين والرقم الوظيفي وأرقام التواصل (قراءة فقط)
            </p>
          </div>
          <span className="px-3 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold font-mono">
            {filtered.length.toLocaleString('en-US')} منسوب
          </span>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3">
          <div className="relative">
            <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالاسم، الرقم الوظيفي، التخصص، أو الجوال..."
              className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <UsersIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
              <p className="text-xs text-[#5A6577]">لا يوجد منسوبون مطابقون للبحث.</p>
            </div>
          ) : (
            <>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                    <th className="py-2.5 px-3 font-semibold">الاسم</th>
                    <th className="py-2.5 px-3 font-semibold">الصفة الوظيفية</th>
                    <th className="py-2.5 px-3 font-semibold">التخصص / المسمى</th>
                    <th className="py-2.5 px-3 font-semibold">الرقم الوظيفي</th>
                    <th className="py-2.5 px-3 font-semibold">الجوال</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {pag.paginatedItems.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                      <td className="py-2.5 px-3 font-bold text-[#1A202C] dark:text-[#ECEFF4]">{u.name}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[10.5px] font-bold">
                          {u.role_label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">{u.specialty || '—'}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#4A5568] dark:text-[#9AA3AF]">{u.job_number || '—'}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#4A5568] dark:text-[#9AA3AF]">{u.phone || '—'}</td>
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
