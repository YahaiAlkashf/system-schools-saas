export default function SalesProfitChart({ period, series = [] }) {
    const maxVal = Math.max(100, ...series.map((r) => Math.max(r.revenue, r.expenses, Math.abs(r.profit))));
    const periodLabel = period === 'weekly' ? 'أسبوعي' : period === 'annual' ? 'سنوي' : 'شهري';

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                    الرسم البياني للإيرادات والمصروفات وصافي الربح ({periodLabel})
                </h2>
                <div className="flex gap-4 text-[11px] font-bold">
                    <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-emerald-600" /> الإيرادات</span>
                    <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-rose-500" /> المصروفات</span>
                    <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-[#1B5E4B]" /> صافي الربح</span>
                </div>
            </div>

            <div className="flex h-64 items-end gap-3 overflow-x-auto border-b border-slate-200 pb-2 pt-4 dark:border-[#2B3036]">
                {series.map((pt, i) => {
                    const revH = Math.max(4, Math.round((pt.revenue / maxVal) * 180));
                    const expH = Math.max(4, Math.round((pt.expenses / maxVal) * 180));
                    const profH = Math.max(4, Math.round((Math.max(0, pt.profit) / maxVal) * 180));
                    return (
                        <div key={i} className="flex min-w-[54px] flex-1 flex-col items-center gap-1">
                            <div
                                className="flex items-end gap-1"
                                title={`المبيعات: ${pt.sales_count} | الإيراد: ${pt.revenue} | المصروف: ${pt.expenses} | الربح: ${pt.profit}`}
                            >
                                <div className="w-3 rounded-t bg-emerald-600 transition-all" style={{ height: `${revH}px` }} />
                                <div className="w-3 rounded-t bg-rose-500 transition-all" style={{ height: `${expH}px` }} />
                                <div className="w-3 rounded-t bg-[#1B5E4B] transition-all" style={{ height: `${profH}px` }} />
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">{pt.label}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
