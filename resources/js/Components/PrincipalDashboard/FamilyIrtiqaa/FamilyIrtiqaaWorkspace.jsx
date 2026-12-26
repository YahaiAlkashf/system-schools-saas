import React, { useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import axios from 'axios';
import {
    ArrowTopRightOnSquareIcon,
    HeartIcon,
    PaperAirplaneIcon,
    PlusIcon,
    TrashIcon,
} from '@heroicons/react/24/outline';

export default function FamilyIrtiqaaWorkspace({ schoolName, students = [] }) {
    const [cards, setCards] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [sendingId, setSendingId] = useState(null);
    const [toast, setToast] = useState('');

    const [form, setForm] = useState({
        student_id: '',
        student_name: '',
        classroom_name: '',
        parent_phone: '',
        period_label: 'الأسبوع الدراسي الحالي',
        academic_rating: 4,
        behavior_rating: 5,
        attendance_rating: 5,
        strengths: '',
        improvement_areas: '',
        family_advice: '',
    });

    const fetchCards = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/principal/family-irtiqaa/records');
            setCards(data.cards || []);
            setStats(data.stats || {});
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCards();
    }, []);

    const handleSelectStudent = (id) => {
        const s = students.find((st) => String(st.id) === String(id));
        if (!s) {
            setForm((f) => ({ ...f, student_id: '' }));
            return;
        }
        setForm((f) => ({
            ...f,
            student_id: s.id,
            student_name: s.name,
            classroom_name: [s.grade, s.classroom].filter(Boolean).join(' / '),
            parent_phone: s.parent_phone || '',
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await axios.post('/principal/family-irtiqaa', {
                ...form,
                student_id: form.student_id || null,
            });
            setToast(data.message);
            setForm({
                student_id: '',
                student_name: '',
                classroom_name: '',
                parent_phone: '',
                period_label: 'الأسبوع الدراسي الحالي',
                academic_rating: 4,
                behavior_rating: 5,
                attendance_rating: 5,
                strengths: '',
                improvement_areas: '',
                family_advice: '',
            });
            await fetchCards();
        } finally {
            setSaving(false);
        }
    };

    const handleSendWhatsApp = async (card) => {
        setSendingId(card.id);
        try {
            const { data } = await axios.post(`/principal/family-irtiqaa/${card.id}/send-whatsapp`);
            setToast(data.message);
            await fetchCards();
        } catch (err) {
            setToast(err.response?.data?.message || 'تعذر الإرسال عبر واتساب.');
        } finally {
            setSendingId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!(await confirmDialog('هل أنت متأكد من حذف بطاقة الارتقاء الأسري؟'))) return;
        await axios.delete(`/principal/family-irtiqaa/${id}`);
        await fetchCards();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                        <HeartIcon className="h-6 w-6 text-emerald-200" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold">المستشار الأسري وبطاقات التقدم «ارتقاء»</h1>
                        <p className="text-xs text-emerald-100">
                            {schoolName} — إصدار بطاقات التقدم الدورية لولي الأمر وتوليد النصائح التربوية وإرسالها عبر واتساب
                        </p>
                    </div>
                </div>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">إجمالي بطاقات ارتقاء</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{stats.total_cards ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">البطاقات المرسلة عبر واتساب</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.sent_whatsapp ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="text-xs text-slate-500">متوسط التحصيل المرصود</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.avg_academic ?? 0} / 5</div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                    onSubmit={handleSubmit}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]"
                >
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                        إصدار بطاقة تقدم جديدة
                    </h2>

                    {students.length > 0 && (
                        <select
                            value={form.student_id}
                            onChange={(e) => handleSelectStudent(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        >
                            <option value="">اختر طالباً من القائمة (اختياري)</option>
                            {students.map((s) => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                        </select>
                    )}

                    <input
                        required
                        type="text"
                        placeholder="اسم الطالب"
                        value={form.student_name}
                        onChange={(e) => setForm({ ...form, student_name: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="text"
                            placeholder="الصف / الفصل"
                            value={form.classroom_name}
                            onChange={(e) => setForm({ ...form, classroom_name: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                        <input
                            type="text"
                            placeholder="جوال ولي الأمر"
                            value={form.parent_phone}
                            onChange={(e) => setForm({ ...form, parent_phone: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                        />
                    </div>

                    <input
                        required
                        type="text"
                        placeholder="الفترة (مثال: الأسبوع الرابع - الفصل الأول)"
                        value={form.period_label}
                        onChange={(e) => setForm({ ...form, period_label: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <div className="grid grid-cols-3 gap-2 text-xs">
                        {[
                            { key: 'academic_rating', label: 'التحصيل' },
                            { key: 'behavior_rating', label: 'السلوك' },
                            { key: 'attendance_rating', label: 'الانضباط' },
                        ].map((r) => (
                            <div key={r.key}>
                                <label className="mb-1 block text-slate-500">{r.label} (1-5)</label>
                                <input
                                    type="number"
                                    min={1}
                                    max={5}
                                    value={form[r.key]}
                                    onChange={(e) => setForm({ ...form, [r.key]: Number(e.target.value) })}
                                    className="w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-center dark:border-[#2B3036] dark:bg-[#161A1E]"
                                />
                            </div>
                        ))}
                    </div>

                    <textarea
                        rows={2}
                        placeholder="نقاط القوة والتميز..."
                        value={form.strengths}
                        onChange={(e) => setForm({ ...form, strengths: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <textarea
                        rows={2}
                        placeholder="جوانب التطوير المقترحة..."
                        value={form.improvement_areas}
                        onChange={(e) => setForm({ ...form, improvement_areas: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <textarea
                        rows={2}
                        placeholder="نصيحة المستشار الأسري (اتركها فارغة للتوليد الذكي تلقائياً)..."
                        value={form.family_advice}
                        onChange={(e) => setForm({ ...form, family_advice: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 p-2.5 text-xs dark:border-[#2B3036] dark:bg-[#161A1E]"
                    />

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                    >
                        {saving ? 'جاري الإصدار...' : 'إصدار بطاقة ارتقاء'}
                    </button>
                </form>

                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328] lg:col-span-2">
                    <h2 className="text-sm font-bold text-slate-800 dark:text-white">بطاقات التقدم الصادرة ({cards.length})</h2>
                    {loading ? (
                        <p className="py-6 text-center text-xs text-slate-400">جاري التحميل...</p>
                    ) : cards.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-400">لم تُصدر أي بطاقة تقدم أسري بعد.</p>
                    ) : (
                        <div className="space-y-3">
                            {cards.map((c) => (
                                <div key={c.id} className="rounded-xl border border-slate-100 p-4 text-xs dark:border-[#2B3036]">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <div className="font-bold text-slate-800 dark:text-white">
                                                {c.student_name} <span className="font-normal text-slate-400">({c.period_label})</span>
                                            </div>
                                            <div className="text-slate-400">
                                                التحصيل: {c.academic_rating}/5 • السلوك: {c.behavior_rating}/5 • الانضباط: {c.attendance_rating}/5
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <a
                                                href={c.share_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-200"
                                            >
                                                <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                                                معاينة
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => handleSendWhatsApp(c)}
                                                disabled={sendingId === c.id}
                                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                                            >
                                                <PaperAirplaneIcon className="h-3.5 w-3.5" />
                                                {c.whatsapp_sent_at ? 'إعادة إرسال واتساب' : 'إرسال لولي الأمر'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(c.id)}
                                                className="text-rose-500 hover:text-rose-700"
                                            >
                                                <TrashIcon className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                    {c.family_advice && (
                                        <div className="mt-2 whitespace-pre-line rounded-lg bg-emerald-50/70 p-2.5 text-emerald-900 dark:bg-[#1F332C] dark:text-emerald-100">
                                            {c.family_advice}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
