import React, { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { confirmDialog } from '../../Context/ConfirmContext';
import axios from 'axios';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import {
    DocumentDuplicateIcon,
    PencilSquareIcon,
    PlusIcon,
    TrashIcon,
} from '@heroicons/react/24/outline';

const emptyForm = (toolkits) => ({
    id: null,
    name: '',
    billing_cycle: 'annual',
    price: 2000,
    has_discount: false,
    discount_percent: 0,
    price_after_discount: 2000,
    vat_enabled: true,
    vat_rate: 15,
    max_students: '',
    ai_monthly_limit: '',
    allowed_toolkit_keys: toolkits.map((t) => t.key),
    custom_features: [],
    is_active: true,
    is_public: true,
    is_featured: false,
});

export default function Plans({ billingCycles = [], toolkits = [] }) {
    const [plans, setPlans] = useState([]);
    const [stats, setStats] = useState({});
    const [form, setForm] = useState(() => emptyForm(toolkits));
    const [newFeature, setNewFeature] = useState('');
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const fetchData = async () => {
        const res = await axios.get('/super-admin/plans/data');
        setPlans(res.data.plans || []);
        setStats(res.data.stats || {});
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Live linked calculation: Discount FIRST, then VAT on net
    const basePrice = Math.max(0, Number(form.price) || 0);
    const netAmount = form.has_discount ? Math.max(0, Number(form.price_after_discount) || 0) : basePrice;
    const discountAmount = form.has_discount ? Math.max(0, Number((basePrice - netAmount).toFixed(2))) : 0;
    const vatRate = form.vat_enabled ? Math.max(0, Number(form.vat_rate) || 0) : 0;
    const vatAmount = form.vat_enabled ? Number(((netAmount * vatRate) / 100).toFixed(2)) : 0;
    const grossAmount = Number((netAmount + vatAmount).toFixed(2));

    const handlePriceChange = (val) => {
        const num = Math.max(0, Number(val) || 0);
        if (form.has_discount) {
            const pct = Math.min(100, Math.max(0, Number(form.discount_percent) || 0));
            setForm((f) => ({
                ...f,
                price: val,
                price_after_discount: Number((num - (num * pct) / 100).toFixed(2)),
            }));
        } else {
            setForm((f) => ({ ...f, price: val, price_after_discount: num }));
        }
    };

    const handleDiscountPercentChange = (val) => {
        const pct = Math.min(100, Math.max(0, Number(val) || 0));
        const after = Number((basePrice - (basePrice * pct) / 100).toFixed(2));
        setForm((f) => ({ ...f, discount_percent: val, price_after_discount: after }));
    };

    const handlePriceAfterChange = (val) => {
        const after = Number(val) || 0;
        const pct = basePrice > 0 ? Number((((basePrice - after) / basePrice) * 100).toFixed(2)) : 0;
        setForm((f) => ({ ...f, price_after_discount: val, discount_percent: Math.max(0, pct) }));
    };

    const toggleToolkit = (key) => {
        setForm((f) => ({
            ...f,
            allowed_toolkit_keys: f.allowed_toolkit_keys.includes(key)
                ? f.allowed_toolkit_keys.filter((k) => k !== key)
                : [...f.allowed_toolkit_keys, key],
        }));
    };

    const addFeature = () => {
        if (!newFeature.trim()) return;
        setForm((f) => ({ ...f, custom_features: [...f.custom_features, newFeature.trim()] }));
        setNewFeature('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setToast('');

        if (form.has_discount && Number(form.price_after_discount) >= basePrice) {
            setErrorMsg('عند تفعيل الخصم يجب أن يكون السعر بعد الخصم أقل فعلياً من السعر قبل الخصم.');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...form,
                price: Number(form.price),
                discount_percent: form.has_discount ? Number(form.discount_percent) : 0,
                price_after_discount: form.has_discount ? Number(form.price_after_discount) : null,
                vat_rate: form.vat_enabled ? Number(form.vat_rate) : 0,
                max_students: form.max_students === '' ? null : Number(form.max_students),
                ai_monthly_limit: form.ai_monthly_limit === '' ? null : Number(form.ai_monthly_limit),
            };

            const res = form.id
                ? await axios.put(`/super-admin/plans/${form.id}`, payload)
                : await axios.post('/super-admin/plans', payload);

            setToast(res.data.message);
            setForm(emptyForm(toolkits));
            await fetchData();
        } catch (err) {
            const firstErr = Object.values(err.response?.data?.errors || {})?.[0]?.[0];
            setErrorMsg(firstErr || err.response?.data?.message || 'تعذر حفظ الباقة.');
        } finally {
            setSaving(false);
        }
    };

    const editPlan = (p) => {
        setForm({
            id: p.id,
            name: p.name,
            billing_cycle: p.billing_cycle,
            price: p.price_before_discount,
            has_discount: p.discount_amount > 0,
            discount_percent: p.discount_percent,
            price_after_discount: p.price_after_discount,
            vat_enabled: p.vat_enabled,
            vat_rate: p.vat_rate,
            max_students: p.max_students ?? '',
            ai_monthly_limit: p.ai_monthly_limit ?? '',
            allowed_toolkit_keys: p.allowed_toolkit_keys || [],
            custom_features: p.custom_features || [],
            is_active: p.is_active,
            is_public: p.is_public,
            is_featured: p.is_featured,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <SuperAdminLayout>
            <Head title="إدارة الباقات الديناميكية" />

            <div dir="rtl" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                    <div>
                        <h1 className="text-lg font-bold">إدارة الباقات الديناميكية</h1>
                        <p className="text-xs text-emerald-100">
                            تحكم مرن في الأسعار، الخصم المرتبط، الضريبة (VAT)، الحدود البرمجية، والحقائب الـ 12 المفتوحة لكل باقة
                        </p>
                    </div>
                    <div className="flex gap-3 text-xs font-bold">
                        <span className="rounded-xl bg-white/15 px-3 py-1.5">الإجمالي: {stats.total ?? 0}</span>
                        <span className="rounded-xl bg-emerald-400/30 px-3 py-1.5">نشطة: {stats.active ?? 0}</span>
                    </div>
                </div>

                {toast && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                        {toast}
                    </div>
                )}
                {errorMsg && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#2B3036] dark:bg-[#1E2328]">
                    <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                            <PlusIcon className="h-5 w-5 text-[#1B5E4B]" />
                            {form.id ? `تعديل الباقة: ${form.name}` : 'إنشاء باقة اشتراك جديدة'}
                        </h2>
                        {form.id && (
                            <button
                                type="button"
                                onClick={() => setForm(emptyForm(toolkits))}
                                className="text-xs font-bold text-slate-500 underline"
                            >
                                إلغاء التعديل
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <input
                            required
                            type="text"
                            placeholder="اسم الباقة (مثال: الباقة الاحترافية)"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <select
                            value={form.billing_cycle}
                            onChange={(e) => setForm({ ...form, billing_cycle: e.target.value })}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        >
                            {billingCycles.map((c) => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                        <input
                            required
                            type="number"
                            step="0.01"
                            min={0}
                            placeholder="السعر قبل الخصم (ر.س)"
                            value={form.price}
                            onChange={(e) => handlePriceChange(e.target.value)}
                            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                    </div>

                    {/* Limits */}
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-[11px] font-bold text-slate-500">
                                أقصى عدد طلاب (فارغ = غير محدود)
                            </label>
                            <input
                                type="number"
                                min={1}
                                placeholder="غير محدود"
                                value={form.max_students}
                                onChange={(e) => setForm({ ...form, max_students: e.target.value })}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[11px] font-bold text-slate-500">
                                حد طلبات الذكاء الاصطناعي شهرياً (فارغ = غير محدود)
                            </label>
                            <input
                                type="number"
                                min={0}
                                placeholder="غير محدود"
                                value={form.ai_monthly_limit}
                                onChange={(e) => setForm({ ...form, ai_monthly_limit: e.target.value })}
                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                            />
                        </div>
                    </div>

                    {/* Discount & VAT */}
                    <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.has_discount}
                                    onChange={(e) =>
                                        setForm((f) => ({
                                            ...f,
                                            has_discount: e.target.checked,
                                            discount_percent: e.target.checked ? f.discount_percent : 0,
                                            price_after_discount: e.target.checked ? f.price_after_discount : basePrice,
                                        }))
                                    }
                                />
                                تفعيل خصم على الباقة
                            </label>
                            {form.has_discount && (
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="mb-1 block text-[11px] text-slate-500">نسبة الخصم %</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            max={100}
                                            value={form.discount_percent}
                                            onChange={(e) => handleDiscountPercentChange(e.target.value)}
                                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-[11px] text-slate-500">السعر بعد الخصم (ر.س)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min={0}
                                            value={form.price_after_discount}
                                            onChange={(e) => handlePriceAfterChange(e.target.value)}
                                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.vat_enabled}
                                    onChange={(e) => setForm((f) => ({ ...f, vat_enabled: e.target.checked }))}
                                />
                                تفعيل ضريبة القيمة المضافة (VAT)
                            </label>
                            {form.vat_enabled && (
                                <div>
                                    <label className="mb-1 block text-[11px] text-slate-500">نسبة الضريبة %</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min={0}
                                        max={100}
                                        value={form.vat_rate}
                                        onChange={(e) => setForm({ ...form, vat_rate: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Live Breakdown */}
                    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-bold text-[#1B5E4B]">
                        <span>قبل الخصم: {basePrice.toFixed(2)} ر.س</span>
                        <span>←</span>
                        <span>الخصم: -{discountAmount.toFixed(2)} ر.س</span>
                        <span>←</span>
                        <span>الصافي: {netAmount.toFixed(2)} ر.س</span>
                        <span>←</span>
                        <span>الضريبة ({vatRate}%): +{vatAmount.toFixed(2)} ر.س</span>
                        <span>←</span>
                        <span className="rounded-lg bg-[#1B5E4B] px-3 py-1 text-white">
                            الإجمالي النهائي: {grossAmount.toFixed(2)} ر.س
                        </span>
                    </div>

                    {/* Toolkits Checkboxes */}
                    <div>
                        <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-700">
                            <span>الحقائب المفتوحة في الباقة (المختار: {form.allowed_toolkit_keys.length} من {toolkits.length})</span>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setForm((f) => ({ ...f, allowed_toolkit_keys: toolkits.map((t) => t.key) }))}
                                    className="text-[11px] text-[#1B5E4B] underline"
                                >
                                    تحديد الكل
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setForm((f) => ({ ...f, allowed_toolkit_keys: [] }))}
                                    className="text-[11px] text-rose-600 underline"
                                >
                                    إلغاء الكل
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {toolkits.map((tk) => (
                                <label
                                    key={tk.key}
                                    className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-xs ${
                                        form.allowed_toolkit_keys.includes(tk.key)
                                            ? 'border-[#1B5E4B] bg-[#EEF5F2] font-bold text-[#1B5E4B]'
                                            : 'border-slate-200 text-slate-600'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={form.allowed_toolkit_keys.includes(tk.key)}
                                        onChange={() => toggleToolkit(tk.key)}
                                    />
                                    <span className="truncate">{tk.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Custom display features */}
                    <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-700">
                            بنود نصية إضافية للعرض والعقد فقط <span className="font-normal text-slate-400">(ليست قيوداً برمجية)</span>
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="أضف بنداً نصياً..."
                                value={newFeature}
                                onChange={(e) => setNewFeature(e.target.value)}
                                className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                            />
                            <button
                                type="button"
                                onClick={addFeature}
                                className="rounded-xl bg-slate-800 px-4 py-1.5 text-xs font-bold text-white"
                            >
                                إضافة
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {form.custom_features.map((f, i) => (
                                <span key={i} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs">
                                    {f}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setForm((prev) => ({
                                                ...prev,
                                                custom_features: prev.custom_features.filter((_, idx) => idx !== i),
                                            }))
                                        }
                                        className="text-rose-500"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <div className="flex gap-4 text-xs">
                            <label className="flex items-center gap-1.5">
                                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                                نشطة
                            </label>
                            <label className="flex items-center gap-1.5">
                                <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
                                ظاهرة للعامة
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-[#1B5E4B] px-6 py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                        >
                            {saving ? 'جاري الحفظ...' : form.id ? 'حفظ التعديلات' : 'إنشاء الباقة'}
                        </button>
                    </div>
                </form>

                {/* Plans Grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {plans.map((p) => (
                        <div key={p.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800">{p.name}</h3>
                                    <p className="text-[11px] text-slate-400">{p.billing_cycle_label}</p>
                                </div>
                                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${p.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                    {p.is_active ? 'نشطة' : 'متوقفة'}
                                </span>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                                <div>قبل الخصم: {p.price_before_discount} ر.س</div>
                                {p.discount_amount > 0 && (
                                    <div className="text-amber-700">الخصم: {p.discount_percent}% (-{p.discount_amount} ر.س)</div>
                                )}
                                <div>الضريبة ({p.vat_rate}%): +{p.vat_amount} ر.س</div>
                                <div className="text-sm font-extrabold text-[#1B5E4B]">الإجمالي: {p.gross_amount} ر.س</div>
                            </div>

                            <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
                                <span className="rounded bg-slate-100 px-2 py-0.5">الحقائب: {p.toolkits_count}</span>
                                <span className="rounded bg-slate-100 px-2 py-0.5">الطلاب: {p.max_students ?? 'غير محدود'}</span>
                                <span className="rounded bg-slate-100 px-2 py-0.5">AI/شهر: {p.ai_monthly_limit ?? 'غير محدود'}</span>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-2">
                                <button type="button" onClick={() => editPlan(p)} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold">
                                    <PencilSquareIcon className="h-3.5 w-3.5" /> تعديل
                                </button>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        const r = await axios.post(`/super-admin/plans/${p.id}/duplicate`);
                                        setToast(r.data.message);
                                        fetchData();
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700"
                                >
                                    <DocumentDuplicateIcon className="h-3.5 w-3.5" /> نسخ
                                </button>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        await axios.patch(`/super-admin/plans/${p.id}/toggle`);
                                        fetchData();
                                    }}
                                    className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800"
                                >
                                    {p.is_active ? 'تعطيل' : 'تفعيل'}
                                </button>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        if (!(await confirmDialog(`هل أنت متأكد من حذف باقة "${p.name}"؟`))) return;
                                        await axios.delete(`/super-admin/plans/${p.id}`);
                                        fetchData();
                                    }}
                                    className="mr-auto text-rose-500"
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </SuperAdminLayout>
    );
}
