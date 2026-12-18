import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    BeakerIcon,
    PlusIcon,
    SparklesIcon,
    TrashIcon,
} from '@heroicons/react/24/outline';

export default function SpecializedLabsWorkspace({ schoolName, tracks = [] }) {
    const [modules, setModules] = useState([]);
    const [stats, setStats] = useState({});
    const [trackFilter, setTrackFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [toast, setToast] = useState('');

    const [form, setForm] = useState({
        track: tracks[0]?.value || 'english_ielts',
        title: '',
        level_badge: '',
        target_grade: '',
        objective: '',
        procedure_steps: '',
        resource_link: '',
    });

    const fetchModules = async (track = trackFilter) => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/specialized-labs/records', {
                params: track ? { track } : {},
            });
            setModules(data.modules || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchModules(trackFilter);
    }, [trackFilter]);

    const handleSeed = async () => {
        setSeeding(true);
        try {
            const { data } = await axios.post('/principal/specialized-labs/seed-defaults');
            setToast(data.message);
            await fetchModules();
        } finally {
            setSeeding(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/principal/specialized-labs', {
                ...form,
                resource_link: form.resource_link || null,
            });
            setToast(data.message);
            setForm({
                track: form.track,
                title: '',
                level_badge: '',
                target_grade: '',
                objective: '',
                procedure_steps: '',
                resource_link: '',
            });
            await fetchModules();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        await axios.delete(`/principal/specialized-labs/${id}`);
        await fetchModules();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <BeakerIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">مختبرات التدريب التخصصية (الإنجليزية A1→IELTS • المختبر العلمي • التعليم المهني)</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — تصميم وإدارة الوحدات والتجارب التفاعلية للمرحلة المتوسطة والثانوية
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
                    {seeding ? 'جاري التحميل...' : 'تحميل وحدات نموذجية'}
                </button>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي الوحدات</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.total ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">الإنجليزية (A1→IELTS)</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600">{stats.english_ielts ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">المختبر العلمي التفاعلي</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.science_lab ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">التعليم المهني والتقني</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.vocational_career ?? 0}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                        إضافة وحدة تدريبية تخصصية
                    </h2>

                    <select
                        value={form.track}
                        onChange={(e) => setForm({ ...form, track: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    >
                        {tracks.map((t) => (
                            <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                    </select>

                    <input
                        required
                        type="text"
                        placeholder="عنوان الوحدة أو التجربة..."
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="text"
                            placeholder="المستوى (مثال: B2 / كيمياء)"
                            value={form.level_badge}
                            onChange={(e) => setForm({ ...form, level_badge: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                        <input
                            type="text"
                            placeholder="الصف المستهدف"
                            value={form.target_grade}
                            onChange={(e) => setForm({ ...form, target_grade: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                    </div>

                    <textarea
                        required
                        rows={2}
                        placeholder="الهدف التعليمي / المهاري..."
                        value={form.objective}
                        onChange={(e) => setForm({ ...form, objective: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <textarea
                        rows={3}
                        placeholder="خطوات التنفيذ والتدريب..."
                        value={form.procedure_steps}
                        onChange={(e) => setForm({ ...form, procedure_steps: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <input
                        type="url"
                        placeholder="رابط محاكي أو مورد خارجي (اختياري)"
                        value={form.resource_link}
                        onChange={(e) => setForm({ ...form, resource_link: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                    >
                        {saving ? 'جاري الحفظ...' : 'حفظ الوحدة التخصصية'}
                    </button>
                </form>

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] lg:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-slate-800 dark:text-white">الوحدات والتجارب ({modules.length})</h2>
                        <select
                            value={trackFilter}
                            onChange={(e) => setTrackFilter(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value="">جميع المسارات</option>
                            {tracks.map((t) => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                    </div>

                    {loading ? (
                        <p className="py-6 text-center text-xs text-slate-400">جاري التحميل...</p>
                    ) : modules.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">لا توجد وحدات مضافة بعد.</p>
                    ) : (
                        <div className="space-y-3">
                            {modules.map((m) => (
                                <div key={m.id} className="rounded-xl border border-slate-100 p-4 text-xs dark:border-[#2B3036]">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#1B5E4B]">
                                                    {m.track_label}
                                                </span>
                                                {m.level_badge && (
                                                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-bold text-blue-700">
                                                        {m.level_badge}
                                                    </span>
                                                )}
                                                {m.target_grade && <span className="text-slate-400">{m.target_grade}</span>}
                                            </div>
                                            <div className="mt-1.5 font-bold text-slate-800 dark:text-white">{m.title}</div>
                                            <p className="mt-1 text-slate-600 dark:text-slate-300">{m.objective}</p>
                                            {m.procedure_steps && (
                                                <div className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 p-2.5 text-slate-600 dark:bg-[#252A30] dark:text-slate-300">
                                                    {m.procedure_steps}
                                                </div>
                                            )}
                                            {m.resource_link && (
                                                <a
                                                    href={m.resource_link}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="mt-2 inline-block font-bold text-[#1B5E4B] underline"
                                                >
                                                    فتح المورد التفاعلي
                                                </a>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(m.id)}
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
