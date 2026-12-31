import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../../Components/Common/TablePagination';
import { ChartBarIcon } from '@heroicons/react/24/outline';

export default function SalesAnalytics() {
    const [period, setPeriod] = useState('monthly');
    const [data, setData] = useState({ summary: {}, series: [] });
    const [loading, setLoading] = useState(true);

    const fetchAnalytics = async (p = period) => {
        setLoading(true);
        try {
            const res = await axios.get('/super-admin/sales-analytics/data', {
                params: { period: p },
            });
            setData(res.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics(period);
    }, [period]);

    const s = data.summary || {};
    const series = data.series || [];
    const seriesPag = usePagination(series, 10);
    const maxVal = Math.max(100, ...series.map((r) => Math.max(r.revenue, r.expenses, Math.abs(r.profit))));

    return (
        <SuperAdminLayout>
            <Head title="المبيعات والأرباح والرسوم البيانية" />

            <div dir="rtl" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                    <div className="flex items-center gap-3">
                        <ChartBarIcon className="h-7 w-7 text-amber-300" />
                        <div>
                            <h1 className="text-lg font-bold">تحليلات المبيعات والأرباح</h1>
                            <p className="text-xs text-emerald-100">
                                عدد المبيعات، الإيرادات، المصروفات، وصافي الأرباح بتصنيف أسبوعي وشهري وسنوي
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-1 rounded-xl bg-white/15 p-1 text-xs font-bold">
                        {[
                            { id: 'weekly', label: 'أسبوعي' },
                            { id: 'monthly', label: 'شهري' },
                            { id: 'annual', label: 'سنوي' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setPeriod(tab.id)}
                                className={`rounded-lg px-3.5 py-1.5 transition ${
                                    period === tab.id ? 'bg-white text-[#1B5E4B]' : 'text-white hover:bg-white/10'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">عدد المبيعات (الفواتير المدفوعة)</div>
                        <div className="mt-1 text-2xl font-bold text-blue-600">{s.sales_count ?? 0}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">إجمالي الإيرادات (ر.س)</div>
                        <div className="mt-1 text-2xl font-bold text-emerald-600">{s.total_revenue ?? 0}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">إجمالي المصروفات (ر.س)</div>
                        <div className="mt-1 text-2xl font-bold text-rose-600">{s.total_expenses ?? 0}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">صافي الأرباح (ر.س)</div>
                        <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{s.net_profit ?? 0}</div>
                    </div>
                </div>

                {/* Bar Chart */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-slate-800">
                            الرسم البياني للإيرادات والمصروفات وصافي الربح ({period === 'weekly' ? 'أسبوعي' : period === 'annual' ? 'سنوي' : 'شهري'})
                        </h2>
                        <div className="flex gap-4 text-[11px] font-bold">
                            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-emerald-600" /> الإيرادات</span>
                            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-rose-500" /> المصروفات</span>
                            <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-[#1B5E4B]" /> صافي الربح</span>
                        </div>
                    </div>

                    {loading ? (
                        <div className="py-12 text-center text-xs text-slate-400">جاري تحميل الرسم البياني...</div>
                    ) : (
                        <div className="flex h-64 items-end gap-3 overflow-x-auto border-b border-slate-200 pb-2 pt-4">
                            {series.map((pt, i) => {
                                const revH = Math.max(4, Math.round((pt.revenue / maxVal) * 180));
                                const expH = Math.max(4, Math.round((pt.expenses / maxVal) * 180));
                                const profH = Math.max(4, Math.round((Math.max(0, pt.profit) / maxVal) * 180));
                                return (
                                    <div key={i} className="flex min-w-[54px] flex-1 flex-col items-center gap-1">
                                        <div className="flex items-end gap-1" title={`المبيعات: ${pt.sales_count} | الإيراد: ${pt.revenue} | المصروف: ${pt.expenses} | الربح: ${pt.profit}`}>
                                            <div className="w-3 rounded-t bg-emerald-600 transition-all" style={{ height: `${revH}px` }} />
                                            <div className="w-3 rounded-t bg-rose-500 transition-all" style={{ height: `${expH}px` }} />
                                            <div className="w-3 rounded-t bg-[#1B5E4B] transition-all" style={{ height: `${profH}px` }} />
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-500">{pt.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Detailed Table */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-3 text-sm font-bold text-slate-800">تفاصيل الفترات الزمنية</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-3 py-2">الفترة</th>
                                    <th className="px-3 py-2">عدد المبيعات</th>
                                    <th className="px-3 py-2">الإيرادات (ر.س)</th>
                                    <th className="px-3 py-2">المصروفات (ر.س)</th>
                                    <th className="px-3 py-2">صافي الربح (ر.س)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {seriesPag.paginatedItems.map((pt, i) => (
                                    <tr key={i}>
                                        <td className="px-3 py-2 font-bold">{pt.label}</td>
                                        <td className="px-3 py-2">{pt.sales_count}</td>
                                        <td className="px-3 py-2 text-emerald-700 font-bold">{pt.revenue}</td>
                                        <td className="px-3 py-2 text-rose-600">{pt.expenses}</td>
                                        <td className="px-3 py-2 font-extrabold text-[#1B5E4B]">{pt.profit}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <TablePagination
                        page={seriesPag.page}
                        totalPages={seriesPag.totalPages}
                        totalItems={seriesPag.totalItems}
                        perPage={seriesPag.perPage}
                        onPageChange={seriesPag.setPage}
                        className="mt-3 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036]"
                    />
                </div>
            </div>
        </SuperAdminLayout>
    );
}
