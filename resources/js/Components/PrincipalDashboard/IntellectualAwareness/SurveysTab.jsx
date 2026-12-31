import React, { useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const MONTHS = [
    { num: 1, label: 'محرم' },
    { num: 2, label: 'صفر' },
    { num: 3, label: 'ربيع الأول' },
    { num: 4, label: 'ربيع الآخر' },
    { num: 5, label: 'جمادى الأولى' },
    { num: 6, label: 'جمادى الآخرة' },
    { num: 7, label: 'رجب' },
    { num: 8, label: 'شعبان' },
    { num: 9, label: 'رمضان' },
    { num: 10, label: 'شوال' },
];

export default function SurveysTab({ surveys, targetGroups, onCreateSurvey }) {
    const [saving, setSaving] = useState(false);
    const surveysPag = usePagination(surveys, 10);
    const [form, setForm] = useState({
        month_number: 1,
        month_label: 'محرم',
        target_group: targetGroups[0]?.value || 'students',
        responses_count: 50,
        satisfaction_pct: 90,
        notes: '',
    });

    const handleMonthChange = (num) => {
        const m = MONTHS.find((x) => x.num === Number(num)) || MONTHS[0];
        setForm({ ...form, month_number: m.num, month_label: m.label });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onCreateSurvey(form);
            setForm((prev) => ({ ...prev, notes: '' }));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            <form
                onSubmit={handleSubmit}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
            >
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                    تسجيل نتيجة استبيان شهري (5 فئات × 10 أشهر)
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <select
                        value={form.month_number}
                        onChange={(e) => handleMonthChange(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    >
                        {MONTHS.map((m) => (
                            <option key={m.num} value={m.num}>
                                الشهر {m.num} — {m.label}
                            </option>
                        ))}
                    </select>
                    <select
                        value={form.target_group}
                        onChange={(e) => setForm({ ...form, target_group: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    >
                        {targetGroups.map((g) => (
                            <option key={g.value} value={g.value}>
                                {g.label}
                            </option>
                        ))}
                    </select>
                    <input
                        required
                        type="number"
                        min={0}
                        placeholder="عدد المشاركين"
                        value={form.responses_count}
                        onChange={(e) => setForm({ ...form, responses_count: Number(e.target.value) })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <input
                        required
                        type="number"
                        min={0}
                        max={100}
                        placeholder="نسبة الرضا %"
                        value={form.satisfaction_pct}
                        onChange={(e) => setForm({ ...form, satisfaction_pct: Number(e.target.value) })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <input
                        type="text"
                        placeholder="ملاحظات وتوصيات الاستبيان..."
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        className="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                    >
                        <PlusIcon className="h-4 w-4" />
                        {saving ? 'جاري الحفظ...' : 'حفظ نتيجة الاستبيان'}
                    </button>
                </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                {surveys.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                        لم يتم تسجيل أي استبيانات شهرية بعد.
                    </div>
                ) : (
                    <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500 dark:border-[#2B3036]">
                                    <th className="py-2">الشهر</th>
                                    <th className="py-2">الفئة</th>
                                    <th className="py-2">المشاركون</th>
                                    <th className="py-2">نسبة الرضا والأثر</th>
                                    <th className="py-2">ملاحظات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                {surveysPag.paginatedItems.map((s) => (
                                    <tr key={s.id}>
                                        <td className="py-2.5 font-bold text-slate-800 dark:text-white">{s.month_label}</td>
                                        <td className="py-2.5">{s.target_label}</td>
                                        <td className="py-2.5">{s.responses_count}</td>
                                        <td className="py-2.5">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-[#2B3036]">
                                                    <div
                                                        className="h-full bg-emerald-600"
                                                        style={{ width: `${s.satisfaction_pct}%` }}
                                                    />
                                                </div>
                                                <span className="font-bold text-emerald-700">{s.satisfaction_pct}%</span>
                                            </div>
                                        </td>
                                        <td className="py-2.5">
                                            <ContentModalButton
                                                label="عرض الملاحظات"
                                                title="ملاحظات وتوصيات الاستبيان"
                                                subtitle={`${s.month_label} — ${s.target_label}`}
                                                content={s.notes}
                                                metadata={[
                                                    { label: 'الشهر', value: s.month_label },
                                                    { label: 'الفئة', value: s.target_label },
                                                    { label: 'المشاركون', value: s.responses_count },
                                                    { label: 'نسبة الرضا', value: `${s.satisfaction_pct}%` },
                                                ]}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <TablePagination
                        page={surveysPag.page}
                        totalPages={surveysPag.totalPages}
                        totalItems={surveysPag.totalItems}
                        perPage={surveysPag.perPage}
                        onPageChange={surveysPag.setPage}
                    />
                    </>
                )}
            </div>
        </div>
    );
}
