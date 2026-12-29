import React from 'react';
import {
    ClipboardDocumentCheckIcon,
    LockClosedIcon,
    LockOpenIcon,
    PrinterIcon,
} from '@heroicons/react/24/outline';

const TABS = [
    { id: 'catalog', label: 'النماذج الـ 110 (14 قسماً)' },
    { id: 'quick', label: 'وضع الكنترول السريع' },
    { id: 'meta', label: 'البيانات الموحدة واستيراد نور' },
    { id: 'auditor', label: 'مدقق التناقضات' },
];

export default function ExamControlHeader({
    schoolName,
    summary,
    activeTab,
    onTabChange,
    privacyMode,
    onTogglePrivacy,
    onPrintAuditBundle,
}) {
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <ClipboardDocumentCheckIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-extrabold">05</span>
                            <h1 className="text-lg font-bold">مركز سجلات الاختبارات والكنترول (110 نموذجاً)</h1>
                        </div>
                        <p className="mt-0.5 text-xs text-emerald-100">
                            {schoolName} — البيانات الموحدة • وضع الكنترول السريع • مدقق التناقضات • حزمة الإغلاق A4
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={onTogglePrivacy}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                            privacyMode
                                ? 'bg-emerald-900/60 text-emerald-100 ring-1 ring-emerald-300/40'
                                : 'bg-amber-500/90 text-white'
                        }`}
                    >
                        {privacyMode ? <LockClosedIcon className="h-4 w-4" /> : <LockOpenIcon className="h-4 w-4" />}
                        {privacyMode ? 'حماية الحساس: مفعّل' : 'حماية الحساس: معطّل'}
                    </button>

                    <button
                        type="button"
                        onClick={onPrintAuditBundle}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#1B5E4B] hover:bg-emerald-50"
                    >
                        <PrinterIcon className="h-4 w-4" />
                        حزمة إغلاق الدورة A4
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">إجمالي النماذج الرسمية</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">
                        {summary.forms_count ?? 110}{' '}
                        <span className="text-xs font-normal text-slate-400">({summary.sections_count ?? 14} قسماً)</span>
                    </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">النماذج المنجزة بمدرستك</div>
                    <div className="mt-1 text-2xl font-bold text-indigo-600">{summary.saved_count ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">المعتمدة نهائياً</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{summary.approved_count ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-[11px] text-slate-500">درجة اتساق الكنترول</div>
                    <div
                        className={`mt-1 text-2xl font-bold ${
                            (summary.consistency_score ?? 100) >= 85 ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                    >
                        {summary.consistency_score ?? 100}%
                    </div>
                </div>
            </div>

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
