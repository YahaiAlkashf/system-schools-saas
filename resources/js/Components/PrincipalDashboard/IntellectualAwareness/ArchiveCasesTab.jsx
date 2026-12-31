import React, { useState } from 'react';
import { LockClosedIcon, PlusIcon } from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

export default function ArchiveCasesTab({ cases, caseStatuses, anonymize, onCreateCase, onUpdateCase }) {
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const casesPag = usePagination(cases, 10);
    const [form, setForm] = useState({
        student_name: '',
        grade: '',
        action_taken: '',
        status: caseStatuses[0]?.value || 'open',
        notes: '',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onCreateCase(form);
            setForm({
                student_name: '',
                grade: '',
                action_taken: '',
                status: caseStatuses[0]?.value || 'open',
                notes: '',
            });
        } finally {
            setSaving(false);
        }
    };

    const handleStatusUpdate = async (c, nextStatus) => {
        setBusyId(c.id);
        try {
            await onUpdateCase(c.id, { status: nextStatus, action_taken: c.action_taken, notes: c.notes });
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-4">
            <form
                onSubmit={handleSubmit}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                        إضافة حالة / إجراء إلى الأرشيف السري
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                        <LockClosedIcon className="h-3.5 w-3.5" />
                        {anonymize ? 'إخفاء الهوية مفعّل تلقائياً' : 'العرض الداخلي المصرح به'}
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <input
                        required
                        type="text"
                        placeholder="اسم الطالب (يُحجب عند تفعيل إخفاء الهوية)"
                        value={form.student_name}
                        onChange={(e) => setForm({ ...form, student_name: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <input
                        type="text"
                        placeholder="الصف / المرحلة"
                        value={form.grade}
                        onChange={(e) => setForm({ ...form, grade: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <input
                        required
                        type="text"
                        placeholder="الإجراء التربوي المتخذ"
                        value={form.action_taken}
                        onChange={(e) => setForm({ ...form, action_taken: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    >
                        {caseStatuses.map((s) => (
                            <option key={s.value} value={s.value}>
                                {s.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <input
                        type="text"
                        placeholder="ملاحظات سرية إضافية..."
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
                        {saving ? 'جاري الحفظ...' : 'حفظ بالأرشيف السري'}
                    </button>
                </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                {cases.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                        لا توجد حالات مسجلة في الأرشيف السري حتى الآن.
                    </div>
                ) : (
                    <>
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500 dark:border-[#2B3036]">
                                    <th className="py-2">الرمز</th>
                                    <th className="py-2">الطالب</th>
                                    <th className="py-2">الصف</th>
                                    <th className="py-2">الإجراء المتخذ</th>
                                    <th className="py-2">الحالة</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                {casesPag.paginatedItems.map((c) => (
                                    <tr key={c.id}>
                                        <td className="py-2.5 font-mono text-[11px] font-bold text-[#1B5E4B]">{c.case_code}</td>
                                        <td className="py-2.5 font-bold text-slate-800 dark:text-white">
                                            {anonymize ? c.masked_name : c.student_name}
                                        </td>
                                        <td className="py-2.5 text-slate-500">{c.grade || '—'}</td>
                                        <td className="py-2.5">
                                            <ContentModalButton
                                                label="عرض الإجراء"
                                                title="الإجراء التربوي المتخذ"
                                                subtitle={`${c.case_code} — ${anonymize ? c.masked_name : c.student_name}`}
                                                content={[c.action_taken, c.notes ? `ملاحظات:\n${c.notes}` : null].filter(Boolean).join('\n\n')}
                                                metadata={[
                                                    { label: 'الرمز', value: c.case_code },
                                                    { label: 'الطالب', value: anonymize ? c.masked_name : c.student_name },
                                                    { label: 'الصف', value: c.grade },
                                                ]}
                                            />
                                        </td>
                                        <td className="py-2.5">
                                            <select
                                                disabled={busyId === c.id}
                                                value={c.status}
                                                onChange={(e) => handleStatusUpdate(c, e.target.value)}
                                                className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold dark:border-[#2B3036] dark:bg-[#14171A]"
                                            >
                                                {caseStatuses.map((s) => (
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
                        page={casesPag.page}
                        totalPages={casesPag.totalPages}
                        totalItems={casesPag.totalItems}
                        perPage={casesPag.perPage}
                        onPageChange={casesPag.setPage}
                    />
                    </>
                )}
            </div>
        </div>
    );
}
