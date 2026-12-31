import React from 'react';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../Common/TablePagination';
import { ContentModalButton } from '../Common/ContentDetailModal';

export default function VisitorsLogTable({ visitors = [], onCheckOut }) {
    const pag = usePagination(visitors, 10);
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
            <h2 className="mb-3 text-sm font-bold text-slate-800 dark:text-white">
                سجل الزوار الرقمي ({visitors.length})
            </h2>
            {visitors.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">لا يوجد زوار مسجلون حتى الآن.</div>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500 dark:border-[#2B3036]">
                                    <th className="py-2">التصريح</th>
                                    <th className="py-2">الزائر</th>
                                    <th className="py-2">الصفة</th>
                                    <th className="py-2">السبب</th>
                                    <th className="py-2">وقت الدخول</th>
                                    <th className="py-2">الحالة</th>
                                    <th className="py-2 text-left">إجراء</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                {pag.paginatedItems.map((v) => (
                                    <tr key={v.id}>
                                        <td className="py-2.5 font-mono text-[11px] font-bold text-[#1B5E4B]">{v.badge_code}</td>
                                        <td className="py-2.5 font-bold text-slate-800 dark:text-white">{v.visitor_name}</td>
                                        <td className="py-2.5 text-slate-500">{v.visitor_type}</td>
                                        <td className="py-2.5">
                                            <ContentModalButton
                                                label="عرض السبب"
                                                title="سبب الزيارة"
                                                subtitle={`${v.visitor_name} — ${v.badge_code}`}
                                                content={v.purpose}
                                                metadata={[
                                                    { label: 'الصفة', value: v.visitor_type },
                                                    { label: 'وقت الدخول', value: v.checked_in_at },
                                                    { label: 'الحالة', value: v.status_label },
                                                ]}
                                            />
                                        </td>
                                        <td className="py-2.5 text-slate-500">{v.checked_in_at}</td>
                                        <td className="py-2.5">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                    v.status === 'checked_in'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-emerald-100 text-emerald-800'
                                                }`}
                                            >
                                                {v.status_label}
                                            </span>
                                        </td>
                                        <td className="py-2.5 text-left">
                                            {v.status === 'checked_in' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => onCheckOut(v.id)}
                                                    className="rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-[#1B5E4B]"
                                                >
                                                    تسجيل خروج
                                                </button>
                                            ) : (
                                                <span className="text-[10px] text-slate-400">{v.checked_out_at}</span>
                                            )}
                                        </td>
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
                        className="mt-3 rounded-xl border"
                    />
                </>
            )}
        </div>
    );
}
