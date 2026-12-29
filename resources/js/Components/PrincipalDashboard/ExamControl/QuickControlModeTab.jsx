import React, { useState } from 'react';
import { BoltIcon } from '@heroicons/react/24/outline';

export default function QuickControlModeTab({ settings, onSaveQuickControl }) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        record_date: new Date().toISOString().slice(0, 10),
        subject: '',
        present_count: settings?.total_students || 0,
        absent_count: 0,
        papers_count: settings?.total_students || 0,
        notes: '',
    });

    const mismatchAttendance =
        (settings?.total_students || 0) > 0 &&
        Number(form.present_count) + Number(form.absent_count) !== Number(settings.total_students);
    const mismatchPapers = Number(form.papers_count) !== Number(form.present_count);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onSaveQuickControl({
                subbag_id: 'sec5',
                record_code: 'EX-039',
                record_title: 'كشف رصد الحضور والغياب اليومي واستلام الأوراق (الكنترول السريع)',
                academic_year: settings?.academic_year || '1448هـ',
                record_date: form.record_date,
                status: 'approved',
                summary: `رصد ميداني سريع لمادة: ${form.subject || 'الاختبار اليومي'}`,
                rows: [
                    { item: 'المادة الدراسية', details: form.subject || '—', owner: settings?.control_head || 'الكنترول', status: 'مكتمل' },
                    { item: 'الحاضرون', details: String(form.present_count), owner: 'لجنة الرصد', status: 'مكتمل' },
                    { item: 'الغائبون', details: String(form.absent_count), owner: 'لجنة الرصد', status: 'مكتمل' },
                    { item: 'أوراق الإجابة المستلمة', details: String(form.papers_count), owner: 'الكنترول', status: 'مكتمل' },
                ],
                meta: {
                    present_count: Number(form.present_count),
                    absent_count: Number(form.absent_count),
                    papers_count: Number(form.papers_count),
                },
                notes: form.notes,
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
        >
            <div className="flex items-center gap-2">
                <BoltIcon className="h-5 w-5 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                    وضع الكنترول السريع — الرصد الميداني اليومي لأيام الاختبارات
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">تاريخ اليوم</label>
                    <input
                        required
                        type="date"
                        value={form.record_date}
                        onChange={(e) => setForm({ ...form, record_date: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
                <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">المادة / الفترة</label>
                    <input
                        required
                        type="text"
                        placeholder="مثال: الرياضيات — الفترة الأولى"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
                <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">عدد الحاضرين</label>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.present_count}
                        onChange={(e) => setForm({ ...form, present_count: Number(e.target.value) })}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
                <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">عدد الغائبين</label>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.absent_count}
                        onChange={(e) => setForm({ ...form, absent_count: Number(e.target.value) })}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
                <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">أوراق الإجابة المستلمة</label>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.papers_count}
                        onChange={(e) => setForm({ ...form, papers_count: Number(e.target.value) })}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                </div>
            </div>

            {(mismatchAttendance || mismatchPapers) && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
                    ⚠️ تنبيه مدقق التناقضات الفوري:{' '}
                    {mismatchAttendance &&
                        `مجموع الحاضرين والغائبين (${Number(form.present_count) + Number(form.absent_count)}) لا يساوي إجمالي الطلاب (${settings.total_students}). `}
                    {mismatchPapers && `عدد أوراق الإجابة (${form.papers_count}) لا يساوي عدد الحاضرين (${form.present_count}).`}
                </div>
            )}

            <textarea
                rows={2}
                placeholder="ملاحظات ميدانية (حالات طارئة، فتح المظاريف، تأخر طالب)..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
            />

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#1B5E4B] px-5 py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                >
                    {saving ? 'جاري التوثيق...' : 'اعتماد الرصد اليومي وتحديث مدقق التناقضات'}
                </button>
            </div>
        </form>
    );
}
