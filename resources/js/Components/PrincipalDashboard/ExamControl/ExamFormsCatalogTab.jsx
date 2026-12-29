import React, { useMemo, useState } from 'react';
import {
    CheckCircleIcon,
    DocumentTextIcon,
    LockClosedIcon,
    MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

export default function ExamFormsCatalogTab({ sections, forms, recordsByCode, privacyMode, onOpenForm }) {
    const [selectedSec, setSelectedSec] = useState('ALL');
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return forms.filter((f) => {
            if (selectedSec !== 'ALL' && f.sec !== selectedSec) return false;
            if (q && !f.title.toLowerCase().includes(q) && !f.code.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [forms, selectedSec, search]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div className="relative min-w-[240px] flex-1">
                    <MagnifyingGlassIcon className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="ابحث برمز النموذج (مثل EX-039) أو اسمه..."
                        className="w-full rounded-xl border border-slate-200 py-2 pe-3 ps-9 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
                <select
                    value={selectedSec}
                    onChange={(e) => setSelectedSec(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-[#2B3036] dark:bg-[#14171A]"
                >
                    <option value="ALL">جميع الأقسام الـ 14 ({forms.length} نموذجاً)</option>
                    {sections.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.title}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((f) => {
                    const saved = recordsByCode[f.code];
                    const masked = privacyMode && f.is_sensitive;
                    return (
                        <div
                            key={f.code}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#1B5E4B]/50 dark:border-[#2B3036] dark:bg-[#1E2328]"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded bg-[#EEF5F2] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#1B5E4B]">
                                        {f.code}
                                    </span>
                                    <div className="flex items-center gap-1">
                                        {f.is_sensitive && (
                                            <span className="inline-flex items-center gap-0.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                                <LockClosedIcon className="h-3 w-3" />
                                                حساس
                                            </span>
                                        )}
                                        {saved && (
                                            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                                <CheckCircleIcon className="h-3 w-3" />
                                                {saved.status === 'approved' ? 'معتمد' : 'محفوظ'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <h3 className="mt-2 text-xs font-bold text-slate-800 dark:text-white">
                                    {masked ? 'نموذج سري محجوب (وضع العرض العام)' : f.title}
                                </h3>
                            </div>

                            <button
                                type="button"
                                disabled={masked}
                                onClick={() => onOpenForm(f)}
                                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#EEF5F2] px-3 py-1.5 text-[11px] font-bold text-[#1B5E4B] hover:bg-[#1B5E4B] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <DocumentTextIcon className="h-3.5 w-3.5" />
                                {saved ? 'فتح / تعديل وطباعة A4' : 'تعبئة النموذج A4'}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
