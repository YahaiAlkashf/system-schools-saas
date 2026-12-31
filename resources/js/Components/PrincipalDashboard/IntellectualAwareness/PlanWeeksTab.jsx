import React, { useMemo, useState } from 'react';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

export default function PlanWeeksTab({ weeks, planStatuses, axes, onUpdateWeek }) {
    const [termFilter, setTermFilter] = useState('ALL');
    const [axisFilter, setAxisFilter] = useState('ALL');
    const [savingId, setSavingId] = useState(null);

    const filtered = useMemo(() => {
        return weeks.filter((w) => {
            if (termFilter !== 'ALL' && w.term !== termFilter) return false;
            if (axisFilter !== 'ALL' && w.axis !== axisFilter) return false;
            return true;
        });
    }, [weeks, termFilter, axisFilter]);

    const weeksPag = usePagination(filtered, 10);

    const handleStatusChange = async (week, nextStatus) => {
        setSavingId(week.id);
        try {
            await onUpdateWeek(week.id, { status: nextStatus, owner: week.owner, notes: week.notes });
        } finally {
            setSavingId(null);
        }
    };

    return (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                    الخطة التشغيلية السنوية للوعي الفكري (36 أسبوعاً)
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={termFilter}
                        onChange={(e) => setTermFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    >
                        <option value="ALL">جميع الفصول (36 أسبوعاً)</option>
                        <option value="الأول">الفصل الأول (1–18)</option>
                        <option value="الثاني">الفصل الثاني (19–36)</option>
                    </select>
                    <select
                        value={axisFilter}
                        onChange={(e) => setAxisFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    >
                        <option value="ALL">جميع المحاور الخمسة</option>
                        {axes.map((a) => (
                            <option key={a.value} value={a.value}>
                                {a.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                    <thead>
                        <tr className="border-b border-slate-200 text-slate-500 dark:border-[#2B3036]">
                            <th className="py-2.5">الأسبوع</th>
                            <th className="py-2.5">الفصل</th>
                            <th className="py-2.5">المحور</th>
                            <th className="py-2.5">المبادرة والنشاط</th>
                            <th className="py-2.5">المسؤول</th>
                            <th className="py-2.5">الحالة</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                        {weeksPag.paginatedItems.map((w) => (
                            <tr key={w.id} className="hover:bg-slate-50/70 dark:hover:bg-[#252A30]/50">
                                <td className="py-2.5 font-bold text-[#1B5E4B]">أسبوع {w.week_number}</td>
                                <td className="py-2.5 text-slate-500">{w.term}</td>
                                <td className="py-2.5">
                                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                        {w.axis_label}
                                    </span>
                                </td>
                                <td className="py-2.5">
                                    <ContentModalButton
                                        label="عرض النشاط"
                                        title={`مبادرة ونشاط الأسبوع ${w.week_number}`}
                                        subtitle={`${w.term} — ${w.axis_label}`}
                                        content={[w.title, w.notes ? `ملاحظات:\n${w.notes}` : null].filter(Boolean).join('\n\n')}
                                        metadata={[
                                            { label: 'الأسبوع', value: `أسبوع ${w.week_number}` },
                                            { label: 'الفصل', value: w.term },
                                            { label: 'المحور', value: w.axis_label },
                                            { label: 'المسؤول', value: w.owner },
                                        ]}
                                    />
                                </td>
                                <td className="py-2.5 text-slate-500">{w.owner}</td>
                                <td className="py-2.5">
                                    <select
                                        disabled={savingId === w.id}
                                        value={w.status}
                                        onChange={(e) => handleStatusChange(w, e.target.value)}
                                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold dark:border-[#2B3036] dark:bg-[#14171A]"
                                    >
                                        {planStatuses.map((s) => (
                                            <option key={s.value} value={s.value}>
                                                {s.label}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <TablePagination
                page={weeksPag.page}
                totalPages={weeksPag.totalPages}
                totalItems={weeksPag.totalItems}
                perPage={weeksPag.perPage}
                onPageChange={weeksPag.setPage}
            />
        </div>
    );
}
