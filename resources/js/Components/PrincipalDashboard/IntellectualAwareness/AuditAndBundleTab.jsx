import React from 'react';
import { ArrowDownTrayIcon, PrinterIcon } from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

export default function AuditAndBundleTab({ auditLogs, onPrintBundle }) {
    const auditLogsPag = usePagination(auditLogs, 10);
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div>
                    <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                        سجل التدقيق وحزمة الطباعة المجمّعة A4
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        توثيق تلقائي لكل العمليات المنفذة في حقيبة الوعي الفكري مع إمكانية التصدير CSV أو طباعة حزمة الإنجاز كاملة.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href="/principal/intellectual-awareness/audit/export"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-[#2B3036] dark:text-slate-200"
                    >
                        <ArrowDownTrayIcon className="h-4 w-4" />
                        تصدير سجل التدقيق CSV
                    </a>
                    <button
                        type="button"
                        onClick={onPrintBundle}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white hover:bg-[#154A3B]"
                    >
                        <PrinterIcon className="h-4 w-4" />
                        طباعة الحزمة المجمّعة A4
                    </button>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                {auditLogs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                        سجل التدقيق فارغ حالياً — سيُسجّل كل إجراء تلقائياً.
                    </div>
                ) : (
                    <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500 dark:border-[#2B3036]">
                                    <th className="py-2">التاريخ والوقت</th>
                                    <th className="py-2">المنفّذ</th>
                                    <th className="py-2">الصلاحية</th>
                                    <th className="py-2">الإجراء</th>
                                    <th className="py-2">التفاصيل</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                {auditLogsPag.paginatedItems.map((l) => (
                                    <tr key={l.id}>
                                        <td className="py-2.5 text-slate-500">{l.created_at}</td>
                                        <td className="py-2.5 font-bold text-slate-800 dark:text-white">{l.actor_name}</td>
                                        <td className="py-2.5 text-slate-500">{l.actor_role}</td>
                                        <td className="py-2.5">
                                            <span className="rounded bg-[#EEF5F2] px-2 py-0.5 text-[10px] font-bold text-[#1B5E4B]">
                                                {l.action_label}
                                            </span>
                                        </td>
                                        <td className="py-2.5">
                                            <ContentModalButton
                                                label="عرض التفاصيل"
                                                title="تفاصيل سجل التدقيق"
                                                subtitle={l.action_label}
                                                content={l.details}
                                                metadata={[
                                                    { label: 'التاريخ والوقت', value: l.created_at },
                                                    { label: 'المنفّذ', value: l.actor_name },
                                                    { label: 'الصلاحية', value: l.actor_role },
                                                    { label: 'الإجراء', value: l.action_label },
                                                ]}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <TablePagination
                        page={auditLogsPag.page}
                        totalPages={auditLogsPag.totalPages}
                        totalItems={auditLogsPag.totalItems}
                        perPage={auditLogsPag.perPage}
                        onPageChange={auditLogsPag.setPage}
                    />
                    </>
                )}
            </div>
        </div>
    );
}
