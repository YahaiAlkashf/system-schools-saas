import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    PlusIcon,
    SparklesIcon,
    SunIcon,
    TrashIcon,
} from '@heroicons/react/24/outline';

export default function EarlyChildhoodWorkspace({ schoolName, domains = [], masteryLevels = [] }) {
    const [activities, setActivities] = useState([]);
    const [stats, setStats] = useState({});
    const [domainFilter, setDomainFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [toast, setToast] = useState('');

    const [form, setForm] = useState({
        child_name: '',
        age_group: '4-5 سنوات',
        domain: domains[0]?.value || 'sensory_motor',
        activity_title: '',
        mastery_level: 'developing',
        sensory_tools: '',
        teacher_notes: '',
        activity_date: new Date().toISOString().slice(0, 10),
    });

    const fetchActivities = async (domain = domainFilter) => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/early-childhood/records', {
                params: domain ? { domain } : {},
            });
            setActivities(data.activities || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities(domainFilter);
    }, [domainFilter]);

    const handleSeed = async () => {
        setSeeding(true);
        try {
            const { data } = await axios.post('/principal/early-childhood/seed-defaults');
            setToast(data.message);
            await fetchActivities();
        } finally {
            setSeeding(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/principal/early-childhood', form);
            setToast(data.message);
            setForm({
                child_name: '',
                age_group: '4-5 سنوات',
                domain: form.domain,
                activity_title: '',
                mastery_level: 'developing',
                sensory_tools: '',
                teacher_notes: '',
                activity_date: new Date().toISOString().slice(0, 10),
            });
            await fetchActivities();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        await axios.delete(`/principal/early-childhood/${id}`);
        await fetchActivities();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <SunIcon className="h-6 w-6 text-amber-300" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">مختبر اللعب المنظم والتهيئة الحسية (الطفولة المبكرة)</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — توثيق الأنشطة النمائية والحسية وتقييم إتقان مهارات رياض الأطفال والصفوف الأولية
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
                    {seeding ? 'جاري التحميل...' : 'تحميل أنشطة نموذجية'}
                </button>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي الأنشطة الموثقة</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.total ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">مهارات متقنة</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.mastered ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">تحتاج تهيئة ودعم</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.needs_support ?? 0}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                        توثيق نشاط نمائي / حسي
                    </h2>

                    <input
                        type="text"
                        placeholder="اسم الطفل أو المجموعة (اختياري)"
                        value={form.child_name}
                        onChange={(e) => setForm({ ...form, child_name: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <select
                            value={form.age_group}
                            onChange={(e) => setForm({ ...form, age_group: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value="3-4 سنوات">3-4 سنوات (مستوى 1)</option>
                            <option value="4-5 سنوات">4-5 سنوات (مستوى 2)</option>
                            <option value="5-6 سنوات">5-6 سنوات (تمهيدي)</option>
                            <option value="6-8 سنوات">6-8 سنوات (صفوف أولية)</option>
                        </select>
                        <input
                            required
                            type="date"
                            value={form.activity_date}
                            onChange={(e) => setForm({ ...form, activity_date: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                    </div>

                    <select
                        value={form.domain}
                        onChange={(e) => setForm({ ...form, domain: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    >
                        {domains.map((d) => (
                            <option key={d.value} value={d.value}>{d.label}</option>
                        ))}
                    </select>

                    <input
                        required
                        type="text"
                        placeholder="عنوان النشاط المنظم..."
                        value={form.activity_title}
                        onChange={(e) => setForm({ ...form, activity_title: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <select
                        value={form.mastery_level}
                        onChange={(e) => setForm({ ...form, mastery_level: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    >
                        {masteryLevels.map((m) => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>

                    <input
                        type="text"
                        placeholder="الأدوات الحسية المستخدمة..."
                        value={form.sensory_tools}
                        onChange={(e) => setForm({ ...form, sensory_tools: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <textarea
                        rows={2}
                        placeholder="ملاحظات المعلمة النمائية..."
                        value={form.teacher_notes}
                        onChange={(e) => setForm({ ...form, teacher_notes: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                    >
                        {saving ? 'جاري الحفظ...' : 'حفظ النشاط'}
                    </button>
                </form>

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] lg:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-slate-800 dark:text-white">سجل الأنشطة ({activities.length})</h2>
                        <select
                            value={domainFilter}
                            onChange={(e) => setDomainFilter(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value="">جميع المجالات النمائية</option>
                            {domains.map((d) => (
                                <option key={d.value} value={d.value}>{d.label}</option>
                            ))}
                        </select>
                    </div>

                    {loading ? (
                        <p className="py-6 text-center text-xs text-slate-400">جاري التحميل...</p>
                    ) : activities.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">لا توجد أنشطة موثقة بعد.</p>
                    ) : (
                        <div className="space-y-3">
                            {activities.map((a) => (
                                <div key={a.id} className="rounded-xl border border-slate-100 p-4 text-xs dark:border-[#2B3036]">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#1B5E4B]">
                                                    {a.domain_label}
                                                </span>
                                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-800">
                                                    {a.mastery_label}
                                                </span>
                                                <span className="text-slate-400">{a.age_group} • {a.activity_date}</span>
                                            </div>
                                            <div className="mt-1.5 font-bold text-slate-800 dark:text-white">
                                                {a.activity_title} ({a.child_name})
                                            </div>
                                            {a.sensory_tools && (
                                                <div className="mt-1 text-slate-500">الأدوات: {a.sensory_tools}</div>
                                            )}
                                            {a.teacher_notes && (
                                                <div className="mt-1 text-slate-400">{a.teacher_notes}</div>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(a.id)}
                                            className="text-rose-500 hover:text-rose-700"
                                        >
                                            <TrashIcon className="h-4 w-4" />
                                        </button>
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
