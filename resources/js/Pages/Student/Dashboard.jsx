import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AcademicCapIcon,
    ArrowLeftOnRectangleIcon,
    BookOpenIcon,
    CheckBadgeIcon,
    ClipboardDocumentCheckIcon,
    HeartIcon,
    SparklesIcon,
} from '@heroicons/react/24/outline';
import { useTranslation } from '../../hooks/useTranslation';
import LanguageSwitcher from '../../Components/Common/LanguageSwitcher';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../../Components/Common/TablePagination';

export default function StudentDashboard({
    schoolName,
    profile,
    stats,
    volunteerLogs = [],
    examSubmissions = [],
    quduratAttempts = [],
    libraryResources = [],
}) {
    const [tab, setTab] = useState('overview');
    const pag = usePagination(quduratAttempts, 10);
    const { t, dir } = useTranslation();
    const accessibleToolkits = usePage().props.auth?.accessibleToolkits;
    const hasToolkit = (key) => !Array.isArray(accessibleToolkits) || accessibleToolkits.includes(key);

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <div dir={dir} className="min-h-screen bg-slate-50 text-slate-800">
            <Head title={t('role.student_portal')} />

            {/* Top Bar */}
            <header className="bg-[#1B5E4B] text-white shadow">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                            <AcademicCapIcon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold">بوابة الطالب — {schoolName || 'منصة مِدراك'}</h1>
                            <p className="text-xs text-emerald-100">
                                {profile?.name} {profile?.grade ? `• ${profile.grade}` : ''} {profile?.classroom ? `(${profile.classroom})` : ''}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <LanguageSwitcher className="!bg-white/15 !border-white/25 !text-white hover:!bg-white/25" />
                        {hasToolkit('student_family_portal') && (
                            <Link
                                href="/student/qudurat"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-amber-300"
                            >
                                <SparklesIcon className="h-4 w-4" />
                                {t('nav.qudurat_academy')}
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25"
                        >
                            <ArrowLeftOnRectangleIcon className="h-4 w-4" />
                            {t('common.logout')}
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>الساعات التطوعية</span>
                            <HeartIcon className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-[#1B5E4B]">
                            {stats?.volunteer_hours ?? 0} / {stats?.volunteer_target ?? 40}
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-emerald-600"
                                style={{ width: `${stats?.volunteer_pct ?? 0}%` }}
                            />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>متوسط الاختبارات الذكية</span>
                            <ClipboardDocumentCheckIcon className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-800">{stats?.exams_avg ?? 0}%</div>
                        <p className="mt-1 text-xs text-slate-400">عدد الاختبارات: {stats?.exams_count ?? 0}</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>جاهزية القدرات والتحصيلي</span>
                            <SparklesIcon className="h-5 w-5 text-amber-500" />
                        </div>
                        <div className="mt-2 text-2xl font-bold text-amber-600">{stats?.qudurat_avg ?? 0}%</div>
                        <p className="mt-1 text-xs text-slate-400">المحاولات المكتملة: {stats?.qudurat_attempts ?? 0}</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>رقم الهوية / السجل</span>
                            <CheckBadgeIcon className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="mt-2 text-lg font-bold text-slate-800">{profile?.national_id || '—'}</div>
                        <p className="mt-1 text-xs text-slate-400">العام الدراسي: {profile?.academic_year || 'الحالي'}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
                    {[
                        { id: 'overview', label: 'نظرة عامة ومحاولات القدرات' },
                        { id: 'volunteer', label: 'الساعات التطوعية' },
                        { id: 'exams', label: 'نتائج الاختبارات' },
                        { id: 'library', label: 'المكتبة الرقمية' },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTab(t.id)}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                tab === t.id
                                    ? 'bg-[#1B5E4B] text-white'
                                    : 'bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {tab === 'overview' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-800">آخر محاولات أكاديمية القدرات والتحصيلي</h2>
                            <Link
                                href="/student/qudurat"
                                className="rounded-lg bg-[#1B5E4B] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#154A3B]"
                            >
                                ابدأ اختباراً تجريبياً الآن
                            </Link>
                        </div>
                        {quduratAttempts.length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">
                                لم تخض أي اختبار تجريبي بعد — ابدأ الآن لقياس جاهزيتك في القدرات والتحصيلي.
                            </p>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-right text-xs">
                                        <thead className="bg-slate-50 text-slate-500">
                                            <tr>
                                                <th className="px-3 py-2">المسار</th>
                                                <th className="px-3 py-2">النتيجة</th>
                                                <th className="px-3 py-2">النسبة</th>
                                                <th className="px-3 py-2">التاريخ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {pag.paginatedItems.map((a) => (
                                                <tr key={a.id}>
                                                    <td className="px-3 py-2 font-medium">{a.track_label}</td>
                                                    <td className="px-3 py-2">
                                                        {a.correct_answers} / {a.total_questions}
                                                    </td>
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
                )}

                {tab === 'volunteer' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-3 text-sm font-bold text-slate-800">سجل الساعات التطوعية (الهدف: 40 ساعة)</h2>
                        {volunteerLogs.length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">لا توجد ساعات تطوعية مسجلة حالياً.</p>
                        ) : (
                            <div className="space-y-2">
                                {volunteerLogs.map((v) => (
                                    <div key={v.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-800">{v.activity_title}</div>
                                            <div className="text-slate-400">{v.organization || 'المدرسة'} • {v.activity_date}</div>
                                        </div>
                                        <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700">
                                            {v.hours} ساعة
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {tab === 'exams' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-3 text-sm font-bold text-slate-800">نتائج الاختبارات الذكية</h2>
                        {examSubmissions.length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">لا توجد نتائج اختبارات مرصودة بعد.</p>
                        ) : (
                            <div className="space-y-2">
                                {examSubmissions.map((ex) => (
                                    <div key={ex.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-800">{ex.exam_title}</div>
                                            <div className="text-slate-400">{ex.subject_name}</div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold">{ex.score} / {ex.max_score}</span>
                                            <span className={`rounded-full px-2.5 py-0.5 font-bold ${ex.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                                {ex.percentage}%
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {tab === 'library' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                            <BookOpenIcon className="h-5 w-5 text-[#1B5E4B]" />
                            المكتبة الرقمية للمدرسة
                        </h2>
                        {libraryResources.length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">لا توجد موارد رقمية مضافة حالياً.</p>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                {libraryResources.map((r) => (
                                    <div key={r.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-800">{r.title}</div>
                                            <div className="text-slate-400">
                                                {r.resource_type_label} • {r.subject_name} {r.grade_name ? `(${r.grade_name})` : ''}
                                            </div>
                                        </div>
                                        {(r.file_url || r.external_url) && (
                                            <a
                                                href={r.file_url || r.external_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="rounded-lg bg-emerald-50 px-3 py-1.5 font-bold text-[#1B5E4B] hover:bg-emerald-100"
                                            >
                                                فتح
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
