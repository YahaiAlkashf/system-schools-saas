import React, { useMemo, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';

export default function ScenariosTab({ scenarios, onCreateScenario }) {
    const [stageFilter, setStageFilter] = useState('ALL');
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        title: '',
        stage: 'المتوسطة',
        question: '',
        takeaway: '',
    });

    const filtered = useMemo(() => {
        return stageFilter === 'ALL' ? scenarios : scenarios.filter((s) => s.stage === stageFilter);
    }, [scenarios, stageFilter]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onCreateScenario(form);
            setForm({ title: '', stage: 'المتوسطة', question: '', takeaway: '' });
            setShowForm(false);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-800 dark:text-white">
                        بنك السيناريوهات الفكرية الصفية ({filtered.length})
                    </h2>
                    <select
                        value={stageFilter}
                        onChange={(e) => setStageFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    >
                        <option value="ALL">جميع المراحل</option>
                        <option value="الابتدائية">الابتدائية</option>
                        <option value="المتوسطة">المتوسطة</option>
                        <option value="الثانوية">الثانوية</option>
                    </select>
                </div>

                <button
                    type="button"
                    onClick={() => setShowForm(!showForm)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#154A3B]"
                >
                    <PlusIcon className="h-4 w-4" />
                    توليد / إضافة سيناريو جديد
                </button>
            </div>

            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 dark:border-emerald-900/40 dark:bg-[#1E2328]"
                >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                            required
                            type="text"
                            placeholder="عنوان السيناريو / الموقف الصفي"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            className="sm:col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        />
                        <select
                            value={form.stage}
                            onChange={(e) => setForm({ ...form, stage: e.target.value })}
                            className="rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                        >
                            <option value="الابتدائية">الابتدائية</option>
                            <option value="المتوسطة">المتوسطة</option>
                            <option value="الثانوية">الثانوية</option>
                        </select>
                    </div>
                    <textarea
                        required
                        rows={2}
                        placeholder="سؤال النقاش الصفي..."
                        value={form.question}
                        onChange={(e) => setForm({ ...form, question: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <textarea
                        required
                        rows={2}
                        placeholder="الخلاصة التربوية والقيمية المستهدفة..."
                        value={form.takeaway}
                        onChange={(e) => setForm({ ...form, takeaway: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#14171A]"
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="rounded-xl bg-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
                        >
                            إلغاء
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                        >
                            {saving ? 'جاري الحفظ...' : 'حفظ السيناريو'}
                        </button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filtered.map((s) => (
                    <div
                        key={s.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-bold text-slate-800 dark:text-white">{s.title}</h3>
                            <span className="rounded-md bg-[#EEF5F2] px-2 py-0.5 text-[10px] font-bold text-[#1B5E4B]">
                                {s.stage}
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                            <strong>سؤال النقاش:</strong> {s.question}
                        </p>
                        <p className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                            <strong>الخلاصة التربوية:</strong> {s.takeaway}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}
