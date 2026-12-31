import React, { useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import axios from 'axios';
import {
    AcademicCapIcon,
    PlusIcon,
    SparklesIcon,
    TrashIcon,
    TrophyIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function QuduratAcademyWorkspace({ schoolName, tracks = [], difficulties = [] }) {
    const [data, setData] = useState({ stats: {}, questions: [], leaderboard: [] });
    const [trackFilter, setTrackFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [seeding, setSeeding] = useState(false);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');

    const [form, setForm] = useState({
        track: tracks[0]?.value || 'quantitative',
        difficulty: 'medium',
        question_text: '',
        opt0: '',
        opt1: '',
        opt2: '',
        opt3: '',
        correct_index: 0,
        explanation: '',
    });

    const fetchData = async (track = trackFilter) => {
        setLoading(true);
        try {
            const res = await axios.get('/principal/qudurat-academy/data', {
                params: track ? { track } : {},
            });
            setData(res.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(trackFilter);
    }, [trackFilter]);

    const handleSeedDefaults = async () => {
        setSeeding(true);
        try {
            const res = await axios.post('/principal/qudurat-academy/seed-defaults');
            setToast(res.data.message);
            await fetchData();
        } finally {
            setSeeding(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await axios.post('/principal/qudurat-academy/questions', {
                track: form.track,
                difficulty: form.difficulty,
                question_text: form.question_text,
                options: [form.opt0, form.opt1, form.opt2, form.opt3],
                correct_index: Number(form.correct_index),
                explanation: form.explanation,
            });
            setToast(res.data.message);
            setForm({
                track: form.track,
                difficulty: 'medium',
                question_text: '',
                opt0: '',
                opt1: '',
                opt2: '',
                opt3: '',
                correct_index: 0,
                explanation: '',
            });
            await fetchData();
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!(await confirmDialog('هل أنت متأكد من حذف هذا السؤال من بنك القدرات؟'))) return;
        await axios.delete(`/principal/qudurat-academy/questions/${id}`);
        await fetchData();
    };

    const stats = data.stats || {};
    const leaderboardPag = usePagination(data.leaderboard || [], 10);

    return (
        <div dir="rtl" className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <SparklesIcon className="h-6 w-6 text-amber-300" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">أكاديمية القدرات والتحصيلي الذكية</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — إدارة بنك أسئلة قياس ومتابعة جاهزية الطلاب
                        </p>
                    </div>
                </div>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي أسئلة البنك</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.total_questions ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">محاولات الطلاب</div>
                    <div className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">{stats.total_attempts ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">متوسط الجاهزية</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.avg_readiness ?? 0}%</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">الطلاب المتدربون</div>
                    <div className="mt-1 text-2xl font-bold text-blue-600">{stats.active_students ?? 0}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Add Question Form */}
                <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                        إضافة سؤال تدريبي جديد
                    </h2>

                    <div className="grid grid-cols-2 gap-2">
                        <select
                            value={form.track}
                            onChange={(e) => setForm({ ...form, track: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            {tracks.map((t) => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                        <select
                            value={form.difficulty}
                            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            {difficulties.map((d) => (
                                <option key={d.value} value={d.value}>{d.label}</option>
                            ))}
                        </select>
                    </div>

                    <textarea
                        required
                        rows={3}
                        placeholder="نص السؤال..."
                        value={form.question_text}
                        onChange={(e) => setForm({ ...form, question_text: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map((i) => (
                            <input
                                key={i}
                                required
                                type="text"
                                placeholder={`الخيار ${i + 1}`}
                                value={form[`opt${i}`]}
                                onChange={(e) => setForm({ ...form, [`opt${i}`]: e.target.value })}
                                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                            />
                        ))}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs text-slate-500">رقم الإجابة الصحيحة</label>
                        <select
                            value={form.correct_index}
                            onChange={(e) => setForm({ ...form, correct_index: Number(e.target.value) })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value={0}>الخيار 1</option>
                            <option value={1}>الخيار 2</option>
                            <option value={2}>الخيار 3</option>
                            <option value={3}>الخيار 4</option>
                        </select>
                    </div>

                    <input
                        type="text"
                        placeholder="شرح الحل (اختياري)..."
                        value={form.explanation}
                        onChange={(e) => setForm({ ...form, explanation: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                    >
                        {saving ? 'جاري الحفظ...' : 'حفظ السؤال في البنك'}
                    </button>
                </form>

                {/* Questions Bank + Leaderboard */}
                <div className="space-y-6 lg:col-span-2">
                    {/* Leaderboard */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                            <TrophyIcon className="h-5 w-5 text-amber-500" />
                            لوحة الصدارة وجاهزية الطلاب
                        </h2>
                        {(data.leaderboard || []).length === 0 ? (
                            <p className="py-4 text-center text-xs text-slate-400">
                                لم يُكمل الطلاب محاولات تدريبية بعد.
                            </p>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-right text-xs">
                                        <thead className="bg-slate-50 text-slate-500 dark:bg-[#252A30]">
                                            <tr>
                                                <th className="px-3 py-2">الطالب</th>
                                                <th className="px-3 py-2">رقم الهوية</th>
                                                <th className="px-3 py-2">المحاولات</th>
                                                <th className="px-3 py-2">أعلى درجة</th>
                                                <th className="px-3 py-2">المتوسط</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-[#2B3036]">
                                            {leaderboardPag.paginatedItems.map((row, idx) => (
                                                <tr key={idx}>
                                                    <td className="px-3 py-2 font-bold">{row.student_name}</td>
                                                    <td className="px-3 py-2 text-slate-400">{row.national_id || '—'}</td>
                                                    <td className="px-3 py-2">{row.attempts_count}</td>
                                                    <td className="px-3 py-2 font-bold text-emerald-700">{row.best_score}%</td>
                                                    <td className="px-3 py-2 font-bold text-[#1B5E4B]">{row.avg_score}%</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <TablePagination
                                    page={leaderboardPag.page}
                                    totalPages={leaderboardPag.totalPages}
                                    totalItems={leaderboardPag.totalItems}
                                    perPage={leaderboardPag.perPage}
                                    onPageChange={leaderboardPag.setPage}
                                    className="mt-3 rounded-xl border border-slate-200 dark:border-[#2B3036]"
                                />
                            </>
                        )}
                    </div>

                    {/* Question Bank List */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                                <AcademicCapIcon className="h-5 w-5 text-[#1B5E4B]" />
                                بنك الأسئلة ({(data.questions || []).length})
                            </h2>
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
                            <p className="py-6 text-center text-xs text-slate-400">جاري تحميل البنك...</p>
                        ) : (data.questions || []).length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">
                                لا توجد أسئلة حالياً — اضغط «تحميل أسئلة قياس المعيارية» للبدء فوراً.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {data.questions.map((q) => (
                                    <div
                                        key={q.id}
                                        className="rounded-xl border border-slate-100 p-3 text-xs dark:border-[#2B3036]"
                                    >
                                        <div className="mb-1 flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-[#1B5E4B]">
                                                    {q.track_label}
                                                </span>
                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                                                    {q.difficulty_label}
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(q.id)}
                                                className="text-rose-500 hover:text-rose-700"
                                                title="حذف السؤال"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                        </div>
                                        <p className="font-bold text-slate-800 dark:text-white">{q.question_text}</p>
                                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                                            {(q.options || []).map((opt, idx) => (
                                                <div
                                                    key={idx}
                                                    className={`rounded-lg px-2 py-1 ${
                                                        idx === q.correct_index
                                                            ? 'bg-emerald-50 font-bold text-emerald-800'
                                                            : 'bg-slate-50 text-slate-600 dark:bg-[#252A30] dark:text-slate-300'
                                                    }`}
                                                >
                                                    {opt}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
