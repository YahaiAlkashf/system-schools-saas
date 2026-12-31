import { useState } from 'react';
import axios from 'axios';
import { confirmDialog } from '../../../Context/ConfirmContext';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { CheckCircleIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function TrialsManagerWorkspace({ initialData }) {
    const [data, setData] = useState(initialData || { stats: {}, trials: [], plans: [], education_types: [], duration_units: [] });
    const [toast, setToast] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [saving, setSaving] = useState(false);

    const trials = data.trials || [];
    const pag = usePagination(trials, 10);

    const [form, setForm] = useState({
        school_name: '',
        education_type: 'government',
        stage: 'مجمع كامل',
        city: 'الرياض',
        subscription_plan_id: initialData?.plans?.[0]?.id || '',
        principal_name: '',
        principal_email: '',
        principal_password: '',
        principal_phone: '',
        duration_value: 2,
        duration_unit: 'day',
    });

    const handleCreateTrial = async (e) => {
        e.preventDefault();
        setToast('');
        setErrorMsg('');
        setSaving(true);
        try {
            const res = await axios.post('/super-admin/trials', form);
            setToast(res.data.message);
            setData(res.data.data);
            setForm((f) => ({ ...f, school_name: '', principal_name: '', principal_email: '', principal_password: '', principal_phone: '' }));
        } catch (err) {
            const firstErr = Object.values(err.response?.data?.errors || {})?.[0]?.[0];
            setErrorMsg(firstErr || err.response?.data?.message || 'تعذر إنشاء الحساب التجريبي.');
        } finally {
            setSaving(false);
        }
    };

    const handleExtend = async (id, days = 7) => {
        const res = await axios.put(`/super-admin/trials/${id}/extend`, { extend_days: days });
        setToast(res.data.message);
        setData(res.data.data);
    };

    const handleConvert = async (id) => {
        if (!(await confirmDialog({
            title: 'تحويل إلى اشتراك مدفوع',
            message: 'هل أنت متأكد من تحويل هذه المدرسة التجريبية إلى اشتراك مدفوع فعلي؟',
            confirmText: 'نعم، حوّل للاشتراك',
            variant: 'primary',
        }))) return;
        const res = await axios.post(`/super-admin/trials/${id}/convert`, { clear_demo_data: false });
        setToast(res.data.message);
        setData(res.data.data);
    };

    const handleDelete = async (id) => {
        if (!(await confirmDialog({
            title: 'حذف الحساب التجريبي',
            message: 'هل أنت متأكد من حذف هذه المدرسة التجريبية نهائياً؟',
            confirmText: 'نعم، احذف المدرسة',
            variant: 'danger',
        }))) return;
        const res = await axios.delete(`/super-admin/trials/${id}`);
        setToast(res.data.message);
        setData(res.data.data);
    };

    return (
        <div dir="rtl" className="space-y-6">
            <div className="rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <h1 className="text-lg font-bold">إدارة الحسابات التجريبية</h1>
                <p className="text-xs text-emerald-100">
                    مرتبطة تلقائياً بالباقات الأساسية — كل باقة أساسية لها نسخة تجريبية بنفس الحقائب والحدود بدون خطوة عقد أو رابط توقيع
                </p>
            </div>

            {toast && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">{toast}</div>}
            {errorMsg && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">{errorMsg}</div>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-xs text-slate-500">إجمالي الحسابات التجريبية</div>
                    <div className="mt-1 text-2xl font-bold text-[#1B5E4B]">{data.stats?.total_trials ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-xs text-slate-500">نشطة حالياً</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{data.stats?.active_trials ?? 0}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-xs text-slate-500">منتهية / متوقفة</div>
                    <div className="mt-1 text-2xl font-bold text-rose-600">{data.stats?.expired_trials ?? 0}</div>
                </div>
            </div>

            <form onSubmit={handleCreateTrial} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                    <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                    إضافة مدرسة تجريبية مرتبطة بباقة أساسية
                </h2>

                <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                    <input required type="text" placeholder="اسم المدرسة التجريبية *" value={form.school_name} onChange={(e) => setForm({ ...form, school_name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                    <select value={form.subscription_plan_id} onChange={(e) => setForm({ ...form, subscription_plan_id: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                        <option value="">اختر الباقة الأساسية المرتبطة</option>
                        {(data.plans || []).map((p) => (
                            <option key={p.id} value={p.id}>{p.name} ({p.toolkits_count} حقيبة)</option>
                        ))}
                    </select>
                    <select value={form.education_type} onChange={(e) => setForm({ ...form, education_type: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                        <option value="government">حكومي</option>
                        <option value="private">أهلي</option>
                        <option value="international">عالمي</option>
                    </select>
                    <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2">
                        <option value="مجمع كامل">مجمع كامل</option>
                        <option value="رياض الأطفال والطفولة المبكرة">رياض الأطفال والطفولة المبكرة</option>
                        <option value="المرحلة الابتدائية">المرحلة الابتدائية</option>
                        <option value="المرحلة المتوسطة">المرحلة المتوسطة</option>
                        <option value="المرحلة الثانوية">المرحلة الثانوية</option>
                    </select>
                    <input type="text" placeholder="المدينة / المنطقة" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                    <div className="flex gap-2">
                        <input type="number" min={1} value={form.duration_value} onChange={(e) => setForm({ ...form, duration_value: Number(e.target.value) })} className="w-20 rounded-xl border border-slate-300 px-2 py-2 text-center" />
                        <select value={form.duration_unit} onChange={(e) => setForm({ ...form, duration_unit: e.target.value })} className="flex-1 rounded-xl border border-slate-300 px-2 py-2">
                            <option value="hour">ساعة</option>
                            <option value="day">يوم</option>
                            <option value="week">أسبوع</option>
                            <option value="month">شهر</option>
                        </select>
                    </div>
                    <input required type="text" placeholder="اسم المدير *" value={form.principal_name} onChange={(e) => setForm({ ...form, principal_name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                    <input required type="email" placeholder="بريد المدير *" value={form.principal_email} onChange={(e) => setForm({ ...form, principal_email: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                    <input required type="password" placeholder="كلمة المرور (6 خانات على الأقل) *" value={form.principal_password} onChange={(e) => setForm({ ...form, principal_password: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2" />
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={saving} className="rounded-xl bg-[#1B5E4B] px-6 py-2 text-xs font-bold text-white hover:bg-[#154A3B]">
                        {saving ? 'جاري الإنشاء وتعبئة الديمو...' : 'إنشاء الحساب التجريبي مباشرة'}
                    </button>
                </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-sm font-bold text-slate-800">المدارس التجريبية الحالية ({(data.trials || []).length})</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-3 py-2">المدرسة</th>
                                <th className="px-3 py-2">النوع / المرحلة</th>
                                <th className="px-3 py-2">الباقة</th>
                                <th className="px-3 py-2">انتهاء التجربة</th>
                                <th className="px-3 py-2">الحالة</th>
                                <th className="px-3 py-2">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {pag.paginatedItems.map((t) => (
                                <tr key={t.id}>
                                    <td className="px-3 py-2 font-bold">{t.name}</td>
                                    <td className="px-3 py-2">{t.education_type_label} • {t.stage}</td>
                                    <td className="px-3 py-2">{t.plan_name || 'عامة'}</td>
                                    <td className="px-3 py-2">{t.trial_ends_at || t.subscription_ends_at}</td>
                                    <td className="px-3 py-2">
                                        <span className={`rounded-full px-2.5 py-0.5 font-bold ${t.subscription_status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                            {t.subscription_status === 'active' ? 'نشطة' : 'منتهية'}
                                        </span>
                                    </td>
                                    <td className="flex items-center gap-2 px-3 py-2">
                                        <button type="button" onClick={() => handleExtend(t.id, 7)} className="rounded-lg bg-amber-50 px-2 py-1 font-bold text-amber-800">+7 أيام</button>
                                        <button type="button" onClick={() => handleConvert(t.id)} className="inline-flex items-center gap-1 rounded-lg bg-[#1B5E4B] px-2 py-1 font-bold text-white">
                                            <CheckCircleIcon className="h-3.5 w-3.5" /> ترقية
                                        </button>
                                        <button type="button" onClick={() => handleDelete(t.id)} className="text-rose-500">
                                            <TrashIcon className="h-4 w-4" />
                                        </button>
                                    </td>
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
                    className="mt-3 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036]"
                />
            </div>
        </div>
    );
}
