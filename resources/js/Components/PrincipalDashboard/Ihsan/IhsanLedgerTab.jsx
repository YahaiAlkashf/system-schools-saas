import { useState, useMemo } from 'react';
import {
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  PrinterIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { formatSar } from './ihsanUtils';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function IhsanLedgerTab({
  board,
  activeCampaign,
  deletingDonationId,
  onOpenReceipt,
  onDeleteDonation,
}) {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  const filteredDonations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (board?.donations || []).filter((d) => {
      if (methodFilter && d.payment_method !== methodFilter) return false;
      if (q) {
        return (
          d.donor_name.toLowerCase().includes(q) ||
          d.receipt_number.toLowerCase().includes(q) ||
          (d.classroom || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [board, search, methodFilter]);

  const donationsPag = usePagination(filteredDonations, 10);

  return (
    <div className="space-y-4">
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم الإيصال أو اسم المساهم أو الفصل..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>

        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs"
        >
          <option value="">كل طرق الدفع</option>
          <option value="cash">نقدي</option>
          <option value="transfer">تحويل / مدى</option>
          <option value="in_kind">مساهمة عينية</option>
        </select>

        {activeCampaign && (
          <a
            href={`/principal/ihsan/campaigns/${activeCampaign.id}/export`}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            <span>تصدير Excel (CSV)</span>
          </a>
        )}

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs font-semibold cursor-pointer"
        >
          <PrinterIcon className="w-4 h-4" />
          <span>طباعة السجل</span>
        </button>
      </div>

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        {filteredDonations.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#5A6577]">
            لا توجد عمليات مالية مسجلة مطابقة للفلتر.
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                  <th className="py-2.5 px-3 font-semibold">رقم الإيصال</th>
                  <th className="py-2.5 px-3 font-semibold">اسم المساهم</th>
                  <th className="py-2.5 px-3 font-semibold">الفصل / الصفة</th>
                  <th className="py-2.5 px-3 font-semibold">المبلغ</th>
                  <th className="py-2.5 px-3 font-semibold">الطريقة</th>
                  <th className="py-2.5 px-3 font-semibold">التاريخ</th>
                  <th className="no-print py-2.5 px-3 font-semibold text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {donationsPag.paginatedItems.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#1F3A5F] dark:text-[#93C5FD]">
                      {d.receipt_number}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                      {d.donor_name}
                      {d.is_anonymous && (
                        <span className="mr-1.5 text-[10px] px-1.5 py-0.5 rounded bg-[#EEF2F7] text-[#1F3A5F]">
                          فاعل خير
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">{d.classroom}</td>
                    <td className="py-2.5 px-3 font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
                      {formatSar(d.amount)}
                    </td>
                    <td className="py-2.5 px-3">{d.payment_method_label}</td>
                    <td className="py-2.5 px-3 text-[#5A6577] dark:text-[#9AA3AF] whitespace-nowrap">
                      {d.donated_at}
                    </td>
                    <td className="no-print py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenReceipt({
                              ...d,
                              campaign_title: activeCampaign?.title || '',
                            })
                          }
                          className="px-2 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
                        >
                          إيصال
                        </button>
                        <button
                          type="button"
                          disabled={deletingDonationId === d.id}
                          onClick={() => onDeleteDonation(d)}
                          className="p-1 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] cursor-pointer disabled:opacity-50"
                          title="حذف"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            page={donationsPag.page}
            totalPages={donationsPag.totalPages}
            totalItems={donationsPag.totalItems}
            perPage={donationsPag.perPage}
            onPageChange={donationsPag.setPage}
          />
          </>
        )}
      </div>
    </div>
  );
}
