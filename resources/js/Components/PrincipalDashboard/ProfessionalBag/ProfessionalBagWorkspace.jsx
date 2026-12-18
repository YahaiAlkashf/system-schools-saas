import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    BriefcaseIcon,
    PlusIcon,
    SparklesIcon,
    TrashIcon,
} from '@heroicons/react/24/outline';

export default function ProfessionalBagWorkspace({ schoolName, sections = [] }) {
    const [items, setItems] = useState([]);
    const [stats, setStats] = useState({});
    const [sectionFilter, setSectionFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [toast, setToast] = useState('');

    const [form, setForm] = useState({
        section: sections[0]?.value || 'start_of_year',
        target_person_name: '',
        title: '',
        due_date: '',
        completion_pct: 50,
        notes: '',
    });

    const fetchItems = async (sec = sectionFilter) => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/professional-bag/records', {
                params: sec ? { section: sec } : {},
            });
            setItems(data.items || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems(sectionFilter);
    }, [sectionFilter]);

    const handleSeed = async () => {
        setSeeding(true);
        try {
            const { data } = await axios.post('/principal/professional-bag/seed-defaults');
            setToast(data.message);
            await fetchItems();
        } finally {
            setSeeding(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/principal/professional-bag', {
                ...form,
                due_date: form.due_date || null,
            });
            setToast(data.message);
            setForm({
                section: form.section,
                target_person_name: '',
                title: '',
                due_date: '',
                completion_pct: 50,
                notes: '',
            });
            await fetchItems();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        await axios.delete(`/principal/professional-bag/${id}`);
        await fetchItems();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <BriefcaseIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">الحقيبة المتكاملة لبداية العام والانضباط الوظيفي والتطوير المهني</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — 3 حقائب مترابطة لجاهزية العام، الانضباط الوظيفي، وخطط التطوير الفردية
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleSeed}
                    disabled={seeding}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 hover:bg-amber-300 disabled:opacity-50"
                >
                    <SparklesIcon className="h-4 w-4" />
                    {seeding ? 'جاري التحميل...' : 'تحميل بنود معيارية'}
                </button>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">متوسط الإنجاز العام</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.avg_completion ?? 0}%</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">بداية العام</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600">{stats.start_of_year ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">الانضباط الوظيفي</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.staff_discipline ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">التطوير المهني الفردي</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.professional_dev ?? 0}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                        إضافة بند / خطة مهنية
                    </h2>

                    <select
                        value={form.section}
                        onChange={(e) => setForm({ ...form, section: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    >
                        {sections.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                    </select>

                    <input
                        type="text"
                        placeholder="اسم المعلم / الإداري / اللجنة"
                        value={form.target_person_name}
                        onChange={(e) => setForm({ ...form, target_person_name: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <input
                        required
                        type="text"
                        placeholder="عنوان البند أو الخطة..."
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="date"
                            value={form.due_date}
                            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                        <input
                            type="number"
                            min={0}
                            max={100}
                            placeholder="نسبة الإنجاز %"
                            value={form.completion_pct}
                            onChange={(e) => setForm({ ...form, completion_pct: Number(e.target.value) })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                    </div>

                    <textarea
                        rows={2}
                        placeholder="ملاحظات وتوصيات..."
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                    >
                        {saving ? 'جاري الحفظ...' : 'حفظ البند'}
                    </button>
                </form>

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] lg:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-slate-800 dark:text-white">البنود والخطط ({items.length})</h2>
                        <select
                            value={sectionFilter}
                            onChange={(e) => setSectionFilter(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value="">جميع المحاور الثلاثة</option>
                            {sections.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                        </select>
                    </div>

                    {loading ? (
                        <p className="py-6 text-center text-xs text-slate-400">جاري التحميل...</p>
                    ) : items.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">لا توجد بنود مسجلة بعد.</p>
                    ) : (
                        <div className="space-y-3">
                            {items.map((i) => (
                                <div key={i.id} className="rounded-xl border border-slate-100 p-4 text-xs dark:border-[#2B3036]">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#1B5E4B]">
                                                    {i.section_label}
                                                </span>
                                                <span className="text-slate-400">{i.target_person_name}</span>
                                                {i.due_date && <span className="text-slate-400">• {i.due_date}</span>}
                                            </div>
                                            <div className="mt-1.5 font-bold text-slate-800 dark:text-white">{i.title}</div>
                                            {i.notes && <div className="mt-1 text-slate-500">{i.notes}</div>}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-bold text-[#1B5E4B]">
                                                {i.completion_pct}%
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(i.id)}
                                                className="text-rose-500 hover:text-rose-700"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
