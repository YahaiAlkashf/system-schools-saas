import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import axios from 'axios';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ArrowTopRightOnSquareIcon, CheckBadgeIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

export default function ContractTemplatesWorkspace({ template, variables = [], contracts = [], ownerSignature = null, ownerName = 'مالك المنصة' }) {
    const [name, setName] = useState(template?.name || '');
    const [body, setBody] = useState(template?.body || '');
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');
    const contractsPag = usePagination(contracts, 10);

    const insertVar = (v) => setBody((b) => `${b} ${v}`);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await axios.put('/super-admin/contracts/template', { name, body });
            setToast(res.data.message);
        } finally {
            setSaving(false);
        }
    };

    const handleActivate = async (contractId) => {
        const res = await axios.post(`/super-admin/contracts/${contractId}/activate`);
        setToast(res.data.message);
        router.reload();
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <div className="flex items-center gap-3">
                    <DocumentTextIcon className="h-7 w-7 text-emerald-200" />
                    <div>
                        <h1 className="text-lg font-bold">مسودة العقد الإلكتروني والعقود المجمدة للمدارس</h1>
                        <p className="text-xs text-emerald-100">
                            تعديل المسودة يسري على العقود الجديدة فقط — جميع عقود المدارس السابقة محفوظة كنسخة مجمدة (Snapshot)
                        </p>
                    </div>
                </div>
            </div>

            {toast && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                    {toast}
                </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                />

                <div>
                    <div className="mb-2 text-xs font-bold text-slate-500">المتغيرات الديناميكية (اضغط للإدراج داخل النص):</div>
                    <div className="flex flex-wrap gap-1.5">
                        {variables.map((v) => (
                            <button
                                key={v.key}
                                type="button"
                                onClick={() => insertVar(v.key)}
                                title={v.label}
                                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#1B5E4B] hover:bg-emerald-100"
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>
                </div>

                <textarea
                    required
                    rows={10}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-4 text-xs leading-relaxed"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-center">
                        <div className="flex items-center justify-between text-xs font-bold text-[#1B5E4B]">
                            <span>توقيع المالك ({ownerName})</span>
                            <Link href="/super-admin/signature" className="underline">تعديل</Link>
                        </div>
                        {ownerSignature ? (
                            <img src={ownerSignature} alt="توقيع المالك" className="mx-auto h-20 object-contain" />
                        ) : (
                            <div className="py-5 text-xs text-slate-400">
                                لم يتم إضافة توقيع بعد — <Link href="/super-admin/signature" className="font-bold text-[#1B5E4B] underline">أضف توقيعك الآن</Link>
                            </div>
                        )}
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
                        <div className="mb-1 font-bold text-slate-700">توقيع مدير المدرسة (الطرف الثاني)</div>
                        <span>موضع توقيع مدير المدرسة الإلكتروني (Canvas Signature Pad) عند فتح رابط العقد</span>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={saving} className="rounded-xl bg-[#1B5E4B] px-6 py-2 text-xs font-bold text-white hover:bg-[#154A3B]">
                        {saving ? 'جاري الحفظ...' : 'حفظ مسودة العقد'}
                    </button>
                </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-sm font-bold text-slate-800">سجل عقود المدارس المجمدة ({contracts.length})</h2>
                {contracts.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">لا توجد عقود مدارس مصدرة بعد.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-3 py-2">رقم العقد</th>
                                    <th className="px-3 py-2">المدرسة</th>
                                    <th className="px-3 py-2">نوع التعليم</th>
                                    <th className="px-3 py-2">الباقة / الإجمالي</th>
                                    <th className="px-3 py-2">الحالة</th>
                                    <th className="px-3 py-2">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {contractsPag.paginatedItems.map((c) => (
                                    <tr key={c.id}>
                                        <td className="px-3 py-2 font-bold">{c.contract_number}</td>
                                        <td className="px-3 py-2 font-bold">{c.school_name}</td>
                                        <td className="px-3 py-2">{c.education_type_label}</td>
                                        <td className="px-3 py-2">{c.plan_name} ({c.gross_amount} ر.س)</td>
                                        <td className="px-3 py-2">
                                            <span className={`rounded-full px-2.5 py-0.5 font-bold ${c.status === 'signed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                                                {c.status === 'signed' ? (c.school_pending_payment ? 'موقّع — بانتظار الدفع' : 'موقّع ومفعّل') : (c.status_label || 'بانتظار التوقيع')}
                                            </span>
                                        </td>
                                        <td className="flex items-center gap-2 px-3 py-2">
                                            <a href={c.sign_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-bold">
                                                <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" /> الرابط
                                            </a>
                                            {c.status === 'signed' && c.school_pending_payment && (
                                                <button type="button" onClick={() => handleActivate(c.id)} className="inline-flex items-center gap-1 rounded-lg bg-[#1B5E4B] px-2.5 py-1 font-bold text-white">
                                                    <CheckBadgeIcon className="h-3.5 w-3.5" /> تفعيل الاشتراك
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <TablePagination
                    page={contractsPag.page}
                    totalPages={contractsPag.totalPages}
                    totalItems={contractsPag.totalItems}
                    perPage={contractsPag.perPage}
                    onPageChange={contractsPag.setPage}
                    className="mt-3 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036]"
                />
            </div>
        </div>
    );
}
