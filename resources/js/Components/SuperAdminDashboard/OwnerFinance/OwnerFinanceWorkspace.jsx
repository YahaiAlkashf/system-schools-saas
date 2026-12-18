import { useEffect, useState } from 'react';
import axios from 'axios';
import { ChartBarIcon } from '@heroicons/react/24/outline';
import SalesProfitChart from './SalesProfitChart';
import OwnerExpensesSection from './OwnerExpensesSection';

export default function OwnerFinanceWorkspace() {
    const [period, setPeriod] = useState('monthly');
    const [analytics, setAnalytics] = useState({ summary: {}, series: [] });
    const [expenses, setExpenses] = useState([]);
    const [toast, setToast] = useState('');

    const fetchAll = async (p = period) => {
        const [aRes, fRes] = await Promise.all([
            axios.get('/super-admin/sales-analytics/data', { params: { period: p } }),
            axios.get('/super-admin/owner-finance/data'),
        ]);
        setAnalytics(aRes.data);
        setExpenses(fRes.data.expenses || []);
    };

    useEffect(() => {
        fetchAll(period);
    }, [period]);

    const s = analytics.summary || {};

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <ChartBarIcon className="h-6 w-6 text-amber-300" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">المبيعات والأرباح ومالية المالك (CAPEX / OPEX)</h1>
                        <p className="text-xs text-emerald-100">
                            الرسوم البيانية، عدد المبيعات، الإيرادات، المصروفات، وصافي الأرباح بتصنيف أسبوعي / شهري / سنوي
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

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">عدد المبيعات</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600">{s.sales_count ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي الإيرادات (ر.س)</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{s.total_revenue ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي المصروفات (ر.س)</div>
                    <div className="mt-1 text-2xl font-bold text-rose-600">{s.total_expenses ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">صافي الأرباح (ر.س)</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{s.net_profit ?? 0}</div>
                </div>
            </div>

            <SalesProfitChart period={period} series={analytics.series || []} />

            <OwnerExpensesSection
                expenses={expenses}
                onChanged={(msg) => {
                    if (msg) setToast(msg);
                    fetchAll(period);
                }}
            />
        </div>
    );
}
