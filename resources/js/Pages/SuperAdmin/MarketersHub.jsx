import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import usePagination from '../../hooks/usePagination';
import TablePagination from '../../Components/Common/TablePagination';
import { ContentModalButton } from '../../Components/Common/ContentDetailModal';
import {
    ArrowPathIcon,
    ArrowTopRightOnSquareIcon,
    EnvelopeIcon,
    MegaphoneIcon,
} from '@heroicons/react/24/outline';

export default function MarketersHub({ directorates = [] }) {
    const [data, setData] = useState({ affiliates: [], leads: [], messages: [], stats: {} });
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState('');
    const [sending, setSending] = useState(false);

    const affiliatesPag = usePagination(data.affiliates || [], 10);
    const messagesPag = usePagination(data.messages || [], 10);

    const [msgForm, setMsgForm] = useState({
        directorate_name: directorates[0] || 'إدارة تعليم الرياض',
        subject: '',
        message_body: '',
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/super-admin/marketers/data');
            setData(res.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleRotateCode = async (affiliateId) => {
        const res = await axios.post(`/super-admin/marketers/${affiliateId}/rotate-code`);
        setToast(res.data.message);
        await fetchData();
    };

    const handleSendCorrespondence = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            const res = await axios.post('/super-admin/marketers/correspondence', msgForm);
            setToast(res.data.message);
            setMsgForm({ directorate_name: msgForm.directorate_name, subject: '', message_body: '' });
            await fetchData();
        } finally {
            setSending(false);
        }
    };

    return (
        <SuperAdminLayout>
            <Head title="بوابة المسوقين ومراسلات إدارات التعليم" />

            <div dir="rtl" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                            <MegaphoneIcon className="h-6 w-6 text-emerald-200" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold">بوابة المسوقين المستقلة ومراسلات إدارات التعليم (16 إدارة)</h1>
                            <p className="text-xs text-emerald-100">
                                أكواد مسوقين متجددة (24 ساعة)، متابعة ترشيحات المدارس المجانية، والمراسلات الرسمية لإدارات التعليم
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
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">المسوقون المعتمدون</div>
                        <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{data.stats?.affiliates_count ?? 0}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">المدارس المرشحة (تجريبي)</div>
                        <div className="mt-1 text-2xl font-bold text-blue-600">{data.stats?.leads_count ?? 0}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">إدارات التعليم المغطاة</div>
                        <div className="mt-1 text-2xl font-bold text-amber-600">{data.stats?.directorates_count ?? 16}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="text-xs text-slate-500">الخطابات الرسمية الصادرة</div>
                        <div className="mt-1 text-2xl font-bold text-emerald-600">{data.stats?.messages_count ?? 0}</div>
                    </div>
                </div>

                {/* Affiliates with 24h rotating codes & independent portals */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-3 text-sm font-bold text-slate-800">المسوقون والأكواد المتجددة (24 ساعة)</h2>
                    {loading ? (
                        <p className="py-4 text-center text-xs text-slate-400">جاري التحميل...</p>
                    ) : (data.affiliates || []).length === 0 ? (
                        <p className="py-4 text-center text-xs text-slate-400">
                            أضف مسوقاً من صفحة المركز التجاري أولاً ليظهر هنا مع بوابته المستقلة.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-right text-xs">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-3 py-2">المسوق</th>
                                        <th className="px-3 py-2">الكود الدائم</th>
                                        <th className="px-3 py-2">كود الـ 24 ساعة</th>
                                        <th className="px-3 py-2">العمولة</th>
                                        <th className="px-3 py-2">الإجراءات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {affiliatesPag.paginatedItems.map((a) => (
                                        <tr key={a.id}>
                                            <td className="px-3 py-2 font-bold">{a.name}</td>
                                            <td className="px-3 py-2">{a.referral_code}</td>
                                            <td className="px-3 py-2">
                                                {a.temp_code ? (
                                                    <span className="rounded bg-amber-50 px-2 py-0.5 font-bold text-amber-800">
                                                        {a.temp_code} ({a.temp_code_expires_at})
                                                    </span>
                                                ) : '—'}
                                            </td>
                                            <td className="px-3 py-2 font-bold text-[#1B5E4B]">{a.commission_pct}%</td>
                                            <td className="px-3 py-2 flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleRotateCode(a.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-[#1B5E4B] px-2.5 py-1 font-bold text-white hover:bg-[#154A3B]"
                                                >
                                                    <ArrowPathIcon className="h-3.5 w-3.5" />
                                                    توليد كود 24س
                                                </button>
                                                <a
                                                    href={a.portal_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-200"
                                                >
                                                    <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                                                    بوابة المسوق
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <TablePagination
                        page={affiliatesPag.page}
                        totalPages={affiliatesPag.totalPages}
                        totalItems={affiliatesPag.totalItems}
                        perPage={affiliatesPag.perPage}
                        onPageChange={affiliatesPag.setPage}
                        className="mt-3 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036]"
                    />
                </div>

                {/* 16 Education Directorates Correspondence */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <form onSubmit={handleSendCorrespondence} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                            <EnvelopeIcon className="h-5 w-5 text-[#1B5E4B]" />
                            إرسال خطاب رسمي لإدارة تعليم
                        </h2>
                        <select
                            value={msgForm.directorate_name}
                            onChange={(e) => setMsgForm({ ...msgForm, directorate_name: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        >
                            {directorates.map((d) => (
                                <option key={d} value={d}>{d}</option>
                            ))}
                        </select>
                        <input
                            required
                            type="text"
                            placeholder="موضوع الخطاب الرسمي..."
                            value={msgForm.subject}
                            onChange={(e) => setMsgForm({ ...msgForm, subject: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <textarea
                            required
                            rows={4}
                            placeholder="نص الخطاب الموجه لإدارة التعليم..."
                            value={msgForm.message_body}
                            onChange={(e) => setMsgForm({ ...msgForm, message_body: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                        />
                        <button
                            type="submit"
                            disabled={sending}
                            className="w-full rounded-xl bg-[#1B5E4B] py-2 text-xs font-bold text-white hover:bg-[#154A3B]"
                        >
                            {sending ? 'جاري الإرسال...' : 'إصدار وأرشفة الخطاب'}
                        </button>
                    </form>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                        <h2 className="mb-3 text-sm font-bold text-slate-800">أرشيف المراسلات الرسمية ({(data.messages || []).length})</h2>
                        {(data.messages || []).length === 0 ? (
                            <p className="py-6 text-center text-xs text-slate-400">لا توجد مراسلات صادرة بعد.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {messagesPag.paginatedItems.map((m) => (
                                    <div key={m.id} className="rounded-xl border border-slate-100 p-3 text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-bold text-[#1B5E4B]">{m.directorate_name} • {m.reference_number}</span>
                                            <span className="text-slate-400">{m.sent_at}</span>
                                        </div>
                                        <div className="mt-1.5 flex items-center justify-between gap-2 flex-wrap">
                                            <div className="font-bold text-slate-800">{m.subject}</div>
                                            <ContentModalButton
                                                label="عرض نص الخطاب"
                                                title={m.subject || 'نص الخطاب الرسمي'}
                                                subtitle={`${m.directorate_name} • ${m.reference_number}`}
                                                content={m.message_body}
                                                metadata={[
                                                    { label: 'إدارة التعليم', value: m.directorate_name },
                                                    { label: 'الرقم المرجعي', value: m.reference_number },
                                                    { label: 'تاريخ الإرسال', value: m.sent_at },
                                                ]}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <TablePagination
                            page={messagesPag.page}
                            totalPages={messagesPag.totalPages}
                            totalItems={messagesPag.totalItems}
                            perPage={messagesPag.perPage}
                            onPageChange={messagesPag.setPage}
                            className="mt-3 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036]"
                        />
                    </div>
                </div>
            </div>
        </SuperAdminLayout>
    );
}
