import React from 'react';
import {
    LockClosedIcon,
    LockOpenIcon,
    PrinterIcon,
    ShieldCheckIcon,
} from '@heroicons/react/24/outline';

const TABS = [
    { id: 'plan', label: 'الخطة السنوية (36)' },
    { id: 'scenarios', label: 'السيناريوهات (20+)' },
    { id: 'bulletins', label: 'نشرات الخميس (100)' },
    { id: 'surveys', label: 'الاستبيانات الشهرية' },
    { id: 'crises', label: 'الأزمات والشائعات (4)' },
    { id: 'archive', label: 'الأرشيف السري' },
    { id: 'audit', label: 'سجل التدقيق و A4' },
];

export default function AwarenessHeader({
    schoolName,
    kpis,
    activeTab,
    onTabChange,
    anonymize,
    onToggleAnonymize,
    onPrintBundle,
}) {
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <ShieldCheckIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-extrabold">17</span>
                            <h1 className="text-lg font-bold">حقيبة مِدراك للوعي الفكري</h1>
                        </div>
                        <p className="mt-0.5 text-xs text-emerald-100">
                            {schoolName} — المنظومة المؤتمتة لتعزيز الانتماء والوسطية والأمن الفكري
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={onToggleAnonymize}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                            anonymize
                                ? 'bg-emerald-900/60 text-emerald-100 ring-1 ring-emerald-300/40'
                                : 'bg-amber-500/90 text-white'
                        }`}
                    >
                        {anonymize ? <LockClosedIcon className="h-4 w-4" /> : <LockOpenIcon className="h-4 w-4" />}
                        {anonymize ? 'إخفاء الهوية: مفعّل' : 'إخفاء الهوية: معطّل'}
                    </button>

                    <button
                        type="button"
                        onClick={onPrintBundle}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#1B5E4B] hover:bg-emerald-50"
                    >
                        <PrinterIcon className="h-4 w-4" />
                        حزمة الطباعة A4
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">إنجاز الخطة السنوية</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">
                        {kpis.completion_pct ?? 0}%{' '}
                        <span className="text-xs font-normal text-slate-400">
                            ({kpis.weeks_completed ?? 0}/{kpis.weeks_total ?? 36})
                        </span>
                    </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">النشرات المرسلة</div>
                    <div className="mt-1 text-2xl font-bold text-indigo-600">{kpis.bulletins_dispatched ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">متوسط رضا الاستبيانات</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{kpis.avg_satisfaction ?? 0}%</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">حالات الأرشيف / التدقيق</div>
                    <div className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">
                        {kpis.cases_count ?? 0}{' '}
                        <span className="text-xs font-normal text-slate-400">({kpis.audit_count ?? 0} حدث)</span>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                {TABS.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => onTabChange(t.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                            activeTab === t.id
                                ? 'bg-[#1B5E4B] text-white'
                                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#252A30]'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
