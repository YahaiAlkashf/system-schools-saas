import React, { useEffect, useState } from 'react';
import { ArrowUpTrayIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export default function UnifiedMetaTab({ settings, terms, importSources, onSaveMeta, onImportRoster }) {
    const [form, setForm] = useState(settings);
    const [savingMeta, setSavingMeta] = useState(false);

    const [importSource, setImportSource] = useState(importSources[1]?.value || 'noor');
    const [rawLines, setRawLines] = useState('');
    const [importing, setImporting] = useState(false);

    useEffect(() => {
        setForm(settings);
    }, [settings]);

    const handleMetaSubmit = async (e) => {
        e.preventDefault();
        setSavingMeta(true);
        try {
            await onSaveMeta({
                academic_year: form.academic_year || '1448هـ',
                term: form.term || 'first',
                committee_chair: form.committee_chair || '',
                control_head: form.control_head || '',
                total_students: Number(form.total_students || 0),
                total_halls: Number(form.total_halls || 0),
                total_proctors: Number(form.total_proctors || 0),
                exams_start_date: form.exams_start_date || null,
                exams_end_date: form.exams_end_date || null,
            });
        } finally {
            setSavingMeta(false);
        }
    };

    const handleImportSubmit = async (e) => {
        e.preventDefault();
        setImporting(true);
        try {
            await onImportRoster({ import_source: importSource, raw_lines: rawLines });
            setRawLines('');
        } finally {
            setImporting(false);
        }
    };

    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <form
                onSubmit={handleMetaSubmit}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-[#2B3036] dark:bg-[#1E2328]"
            >
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                    البيانات الموحدة لجميع النماذج الـ 110 (تُدخل مرة واحدة)
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">العام الدراسي</label>
                        <input
                            required
                            type="text"
                            value={form.academic_year || ''}
                            onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">الفصل / الدورة</label>
                        <select
                            value={form.term || 'first'}
                            onChange={(e) => setForm({ ...form, term: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        >
                            {terms.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">رئيس لجنة الاختبارات (مدير المدرسة)</label>
                        <input
                            type="text"
                            value={form.committee_chair || ''}
                            onChange={(e) => setForm({ ...form, committee_chair: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">رئيس الكنترول / وكيل الشؤون التعليمية</label>
                        <input
                            type="text"
                            value={form.control_head || ''}
                            onChange={(e) => setForm({ ...form, control_head: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">إجمالي الطلاب المختبرين</label>
                        <input
                            required
                            type="number"
                            min={0}
                            value={form.total_students ?? 0}
                            onChange={(e) => setForm({ ...form, total_students: Number(e.target.value) })}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">عدد القاعات</label>
                            <input
                                required
                                type="number"
                                min={0}
                                value={form.total_halls ?? 0}
                                onChange={(e) => setForm({ ...form, total_halls: Number(e.target.value) })}
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                            />
                        </div>
                        <div>
                            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">الملاحظون</label>
                            <input
                                required
                                type="number"
                                min={0}
                                value={form.total_proctors ?? 0}
                                onChange={(e) => setForm({ ...form, total_proctors: Number(e.target.value) })}
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">بداية الاختبارات</label>
                        <input
                            type="date"
                            value={form.exams_start_date || ''}
                            onChange={(e) => setForm({ ...form, exams_start_date: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                    <div>
                        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">نهاية الاختبارات</label>
                        <input
                            type="date"
                            value={form.exams_end_date || ''}
                            onChange={(e) => setForm({ ...form, exams_end_date: e.target.value })}
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={savingMeta}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-5 py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                    >
                        <CheckCircleIcon className="h-4 w-4" />
                        {savingMeta ? 'جاري الحفظ...' : 'حفظ وتعميم البيانات الموحدة'}
                    </button>
                </div>
            </form>

            <form
                onSubmit={handleImportSubmit}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-[#2B3036] dark:bg-[#1E2328]"
            >
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                        استيراد البيانات الموحدة (نور / مدرستي)
                    </h2>
                    {settings.imported_count > 0 && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            مستورد: {settings.imported_count}
                        </span>
                    )}
                </div>
                <p className="text-[11px] text-slate-500">
                    الصق كشف الطلاب من نظام نور أو مدرستي (سطر لكل طالب بصيغة: الاسم، الصف، القاعة) لتحديث الأعداد والقاعات تلقائياً.
                </p>

                <select
                    value={importSource}
                    onChange={(e) => setImportSource(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                >
                    {importSources.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>

                <textarea
                    required
                    rows={7}
                    value={rawLines}
                    onChange={(e) => setRawLines(e.target.value)}
                    placeholder={"محمد أحمد السالم، أول ثانوي، قاعة 1\nخالد سعد العتيبي، أول ثانوي، قاعة 1\nفيصل علي الحربي، ثاني ثانوي، قاعة 2"}
                    className="w-full rounded-xl border border-slate-200 p-3 font-mono text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                />

                <button
                    type="submit"
                    disabled={importing}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                    <ArrowUpTrayIcon className="h-4 w-4" />
                    {importing ? 'جاري الاستيراد...' : 'استيراد وتحديث البيانات الموحدة'}
                </button>
            </form>
        </div>
    );
}
