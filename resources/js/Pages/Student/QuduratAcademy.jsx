import React, { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import {
    ArrowRightIcon,
    CheckCircleIcon,
    ClockIcon,
    PlayIcon,
    SparklesIcon,
    XCircleIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../../Components/Common/TablePagination';

export default function StudentQuduratAcademy({ schoolName, studentName, tracks = [], recentAttempts = [] }) {
    const [selectedTrack, setSelectedTrack] = useState(tracks[0]?.value || 'quantitative');
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [quizActive, setQuizActive] = useState(false);
    const [result, setResult] = useState(null);
    const [attempts, setAttempts] = useState(recentAttempts);
    const pag = usePagination(attempts, 10);

    useEffect(() => {
        if (!quizActive) return;
        const timer = setInterval(() => {
            setSecondsElapsed((s) => s + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [quizActive]);

    const formatTime = (sec) => {
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        return `${m}:${s}`;
    };

    const startQuiz = async () => {
        setLoading(true);
        setResult(null);
        setAnswers({});
        setSecondsElapsed(0);
        try {
            const { data } = await axios.get('/student/qudurat/questions', {
                params: { track: selectedTrack },
            });
            setQuestions(data.questions || []);
            setQuizActive((data.questions || []).length > 0);
        } finally {
            setLoading(false);
        }
    };

    const submitQuiz = async () => {
        const payloadAnswers = questions
            .filter((q) => answers[q.id] !== undefined)
            .map((q) => ({ question_id: q.id, selected_index: answers[q.id] }));

        if (payloadAnswers.length === 0) return;

        setSubmitting(true);
        try {
            const { data } = await axios.post('/student/qudurat/submit', {
                track: selectedTrack,
                duration_seconds: secondsElapsed,
                answers: payloadAnswers,
            });
            setQuizActive(false);
            setResult(data);
            const trackLabel = tracks.find((t) => t.value === selectedTrack)?.label || selectedTrack;
            setAttempts((prev) => [
                {
                    id: data.attempt.id,
                    track_label: trackLabel,
                    total_questions: data.attempt.total_questions,
                    correct_answers: data.attempt.correct_answers,
                    score_percentage: data.attempt.score_percentage,
                    duration_seconds: secondsElapsed,
                    completed_at: 'الآن',
                },
                ...prev,
            ]);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-800">
            <Head title="أكاديمية القدرات والتحصيلي" />

            <header className="bg-[#1B5E4B] text-white shadow">
                <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
                    <div className="flex items-center gap-3">
                        <SparklesIcon className="h-7 w-7 text-amber-300" />
                        <div>
                            <h1 className="text-base font-bold">أكاديمية القدرات والتحصيلي — {schoolName}</h1>
                            <p className="text-xs text-emerald-100">الطالب: {studentName}</p>
                        </div>
                    </div>
                    <Link
                        href="/student/dashboard"
                        className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25"
                    >
                        <ArrowRightIcon className="h-4 w-4" />
                        العودة لبوابة الطالب
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
                {/* Track Selector */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-3 text-sm font-bold text-slate-800">اختر المسار التدريبي لبدء محاكاة الاختبار</h2>
                    <div className="flex flex-wrap items-center gap-3">
                        <select
                            value={selectedTrack}
                            onChange={(e) => setSelectedTrack(e.target.value)}
                            disabled={quizActive}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
                        >
                            {tracks.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>

                        <button
                            type="button"
                            onClick={startQuiz}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5E4B] px-4 py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                        >
                            <PlayIcon className="h-4 w-4" />
                            {loading ? 'جاري التحميل...' : 'بدء اختبار تجريبي'}
                        </button>

                        {quizActive && (
                            <div className="mr-auto inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                                <ClockIcon className="h-4 w-4" />
                                الوقت المنقضي: {formatTime(secondsElapsed)}
                            </div>
                        )}
                    </div>
                </div>

                {/* Active Quiz */}
                {quizActive && questions.length > 0 && (
                    <div className="space-y-4">
                        {questions.map((q, idx) => (
                            <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                                    <span>السؤال {idx + 1} من {questions.length}</span>
                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">{q.difficulty_label}</span>
                                </div>
                                <p className="mb-4 text-sm font-bold text-slate-800">{q.question_text}</p>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {(q.options || []).map((opt, optIdx) => {
                                        const selected = answers[q.id] === optIdx;
                                        return (
                                            <button
                                                key={optIdx}
                                                type="button"
                                                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                                className={`rounded-xl border px-3 py-2.5 text-right text-xs font-medium transition ${
                                                    selected
                                                        ? 'border-[#1B5E4B] bg-emerald-50 font-bold text-[#1B5E4B]'
                                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={submitQuiz}
                                disabled={submitting || Object.keys(answers).length === 0}
                                className="rounded-xl bg-[#1B5E4B] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                            >
                                {submitting ? 'جاري التصحيح...' : 'إنهاء الاختبار وعرض النتيجة'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Result Feedback */}
                {result && (
                    <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-bold text-[#1B5E4B]">{result.message}</h3>
                            <span className="rounded-full bg-[#1B5E4B] px-4 py-1 text-sm font-bold text-white">
                                {result.attempt.score_percentage}%
                            </span>
                        </div>
                        <div className="space-y-2">
                            {(result.feedback || []).map((f, i) => (
                                <div key={i} className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                                    <div className="flex items-start gap-2">
                                        {f.is_correct ? (
                                            <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
                                        ) : (
                                            <XCircleIcon className="h-5 w-5 shrink-0 text-rose-600" />
                                        )}
                                        <div className="space-y-1">
                                            <div className="font-bold text-slate-800">{f.question_text}</div>
                                            {!f.is_correct && (
                                                <div className="text-emerald-700">الإجابة الصحيحة: {f.correct_option}</div>
                                            )}
                                            {f.explanation && <div className="text-slate-500">الشرح: {f.explanation}</div>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recent Attempts */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-3 text-sm font-bold text-slate-800">سجل محاولاتك التدريبية</h2>
                    {attempts.length === 0 ? (
                        <p className="py-4 text-center text-xs text-slate-400">لا توجد محاولات سابقة بعد.</p>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-right text-xs">
                                    <thead className="bg-slate-50 text-slate-500">
                                        <tr>
                                            <th className="px-3 py-2">المسار</th>
                                            <th className="px-3 py-2">الإجابات الصحيحة</th>
                                            <th className="px-3 py-2">النسبة</th>
                                            <th className="px-3 py-2">التاريخ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {pag.paginatedItems.map((a) => (
                                            <tr key={a.id}>
                                                <td className="px-3 py-2 font-medium">{a.track_label}</td>
                                                <td className="px-3 py-2">{a.correct_answers} / {a.total_questions}</td>
                                                <td className="px-3 py-2 font-bold text-[#1B5E4B]">{a.score_percentage}%</td>
                                                <td className="px-3 py-2 text-slate-400">{a.completed_at}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <TablePagination
                                page={pag.page}
                                totalPages={pag.totalPages}
                                totalItems={pag.totalItems}
                                perPage={pag.perPage}
                                onPageChange={pag.setPage}
                                className="mt-3 rounded-xl border"
                            />
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
