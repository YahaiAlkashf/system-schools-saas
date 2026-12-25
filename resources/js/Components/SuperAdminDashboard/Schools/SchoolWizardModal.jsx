import { useState } from 'react';
import axios from 'axios';
import ComplexBranchesInput from '../../Common/ComplexBranchesInput';

export default function SchoolWizardModal({ isOpen, onClose, educationTypes = [], activePlans = [], onSuccess }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    ministry_code: '',
    is_complex: false,
    branches: [],
    education_type: 'government',
    stage: 'مجمع كامل',
    city: 'الرياض',
    principal_name: '',
    principal_email: '',
    principal_phone: '',
    principal_password: '',
    subscription_plan_id: activePlans[0]?.id || '',
    auto_activate_on_sign: true,
  });
  const [previewText, setPreviewText] = useState('');
  const [createdContract, setCreatedContract] = useState(null);
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setStep(1);
    setPreviewText('');
    setCreatedContract(null);
    setError('');
    onClose();
  };

  const goToPreview = async () => {
    setError('');
    if (!form.subscription_plan_id) {
      setError('يرجى اختيار باقة للمدرسة أولاً.');
      return;
    }
    setBusy(true);
    try {
      const res = await axios.post('/super-admin/schools/preview-contract', {
        name: form.name,
        education_type: form.education_type,
        stage: form.stage,
        city: form.city,
        principal_name: form.principal_name,
        principal_email: form.principal_email,
        subscription_plan_id: form.subscription_plan_id,
      });
      setPreviewText(res.data.rendered_body);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر توليد معاينة العقد.');
    } finally {
      setBusy(false);
    }
  };

  const handleFinalize = async () => {
    setError('');
    setBusy(true);
    try {
      const payload = {
        ...form,
        ministry_code: form.ministry_code?.trim() || null,
        branches: form.is_complex
          ? (form.branches || []).filter((b) => String(b.name || '').trim() !== '')
          : [],
      };
      const res = await axios.post('/super-admin/schools/wizard', payload);
      setCreatedContract(res.data.contract);
      setWhatsappPhone(form.principal_phone || '');
      setStep(4);
      onSuccess?.(res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})?.[0]?.[0];
      setError(firstErr || err.response?.data?.message || 'تعذر إنشاء المدرسة والعقد.');
    } finally {
      setBusy(false);
    }
  };

  const copyLink = () => {
    if (createdContract?.sign_url) {
      navigator.clipboard?.writeText(createdContract.sign_url);
    }
  };

  const buildWaLink = () => {
    let phone = whatsappPhone.replace(/[^0-9]/g, '');
    if (phone.startsWith('05')) phone = '966' + phone.slice(1);
    const text = `السلام عليكم،\nمرفق رابط توقيع عقد الاشتراك الإلكتروني لمدرسة (${form.name}) في منصة مِدراك:\n${createdContract?.sign_url}`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" dir="rtl">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#1C2024] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-[#1B5E4B]">معالج إضافة مدرسة جديدة (4 خطوات)</h2>
            <p className="text-xs text-slate-400">الخطوة {step} من 4</p>
          </div>
          <button type="button" onClick={resetAndClose} className="text-slate-400 hover:text-slate-600 text-lg font-bold">×</button>
        </div>

        <div className="flex gap-2 text-[11px] font-bold">
          {['1. بيانات المدرسة', '2. اختيار الباقة', '3. معاينة العقد', '4. رابط التوقيع'].map((lbl, i) => (
            <div key={lbl} className={`flex-1 rounded-lg px-2 py-1.5 text-center ${step === i + 1 ? 'bg-[#1B5E4B] text-white' : step > i + 1 ? 'bg-emerald-50 text-[#1B5E4B]' : 'bg-slate-100 text-slate-400'}`}>
              {lbl}
            </div>
          ))}
        </div>

        {error && <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{error}</div>}

        {step === 1 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div>
              <label className="mb-1 block font-bold">اسم المدرسة الأساسي *</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold">الرقم الوزاري للمدرسة</label>
              <input type="text" dir="ltr" value={form.ministry_code} onChange={(e) => setForm({ ...form, ministry_code: e.target.value })} placeholder="مثال: 441205" className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-right" />
            </div>
            <div className="sm:col-span-2">
              <ComplexBranchesInput
                idPrefix="wizard"
                isComplex={form.is_complex}
                onToggleComplex={(checked) => setForm((prev) => ({ ...prev, is_complex: checked }))}
                branches={form.branches}
                onChangeBranches={(branches) => setForm((prev) => ({ ...prev, branches }))}
              />
            </div>
            <div>
              <label className="mb-1 block font-bold">نوع التعليم *</label>
              <select value={form.education_type} onChange={(e) => setForm({ ...form, education_type: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2">
                {(educationTypes.length ? educationTypes : [
                  { value: 'government', label: 'حكومي' },
                  { value: 'private', label: 'أهلي' },
                  { value: 'international', label: 'عالمي' },
                ]).map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold">المرحلة التعليمية</label>
              <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2">
                <option value="مجمع كامل">مجمع كامل</option>
                <option value="رياض الأطفال والطفولة المبكرة">رياض الأطفال والطفولة المبكرة</option>
                <option value="المرحلة الابتدائية">المرحلة الابتدائية</option>
                <option value="المرحلة المتوسطة">المرحلة المتوسطة</option>
                <option value="المرحلة الثانوية">المرحلة الثانوية</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-bold">المدينة / المنطقة</label>
              <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold">اسم مدير المدرسة</label>
              <input type="text" value={form.principal_name} onChange={(e) => setForm({ ...form, principal_name: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block font-bold">بريد مدير المدرسة أو رقم الهوية *</label>
              <input
                type="text"
                required
                placeholder="example@school.sa أو 10xxxxxxxx"
                value={form.principal_email}
                onChange={(e) => setForm({ ...form, principal_email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-bold">جوال المدير (للواتساب)</label>
              <input type="text" value={form.principal_phone} onChange={(e) => setForm({ ...form, principal_phone: e.target.value })} placeholder="05xxxxxxxx" className="w-full rounded-xl border border-slate-300 px-3 py-2" />
            </div>
            <div className="sm:col-span-2 flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!form.name.trim() || !form.principal_email.trim()) {
                    setError('يرجى إدخال اسم المدرسة وبريد أو رقم هوية المدير.');
                    return;
                  }
                  setError('');
                  setStep(2);
                }}
                className="rounded-xl bg-[#1B5E4B] px-5 py-2 font-bold text-white"
              >
                التالي: اختيار الباقة
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activePlans.length === 0 ? (
                <p className="col-span-2 py-4 text-center text-xs text-slate-400">
                  لا توجد باقات نشطة — أنشئ باقة من صفحة «الباقات» أولاً.
                </p>
              ) : (
                activePlans.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setForm({ ...form, subscription_plan_id: p.id })}
                    className={`rounded-xl border p-4 text-right text-xs transition ${
                      String(form.subscription_plan_id) === String(p.id)
                        ? 'border-[#1B5E4B] bg-[#EEF5F2] ring-2 ring-[#1B5E4B]/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-sm text-slate-800">{p.name}</div>
                    <div className="text-slate-400">{p.billing_cycle_label} • الحقائب: {p.toolkits_count}</div>
                    <div className="mt-2 font-extrabold text-[#1B5E4B]">الإجمالي: {p.gross_amount} ر.س</div>
                    <div className="text-[11px] text-slate-500">
                      الطلاب: {p.max_students ?? 'غير محدود'} | AI: {p.ai_monthly_limit ?? 'غير محدود'}
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold">السابق</button>
              <button type="button" disabled={busy || activePlans.length === 0} onClick={goToPreview} className="rounded-xl bg-[#1B5E4B] px-5 py-2 text-xs font-bold text-white disabled:opacity-50">
                {busy ? 'جاري التوليد...' : 'التالي: معاينة العقد'}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="max-h-64 overflow-y-auto whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed">
              {previewText}
            </div>

            <label className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-[#1B5E4B]">
              <input
                type="checkbox"
                checked={form.auto_activate_on_sign}
                onChange={(e) => setForm({ ...form, auto_activate_on_sign: e.target.checked })}
              />
              تفعيل الاشتراك تلقائياً فور توقيع المدير
            </label>

            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(2)} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold">السابق</button>
              <button type="button" disabled={busy} onClick={handleFinalize} className="rounded-xl bg-[#1B5E4B] px-5 py-2 text-xs font-bold text-white disabled:opacity-50">
                {busy ? 'جاري الإنشاء...' : 'اعتماد وإنشاء رابط التوقيع'}
              </button>
            </div>
          </div>
        )}

        {step === 4 && createdContract && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-emerald-50 p-4 text-center font-bold text-emerald-800">
              تم إنشاء المدرسة وإصدار العقد المجمد ({createdContract.contract_number}) بنجاح!
            </div>

            <div>
              <label className="mb-1 block font-bold">رابط توقيع العقد لمدير المدرسة:</label>
              <div className="flex gap-2">
                <input readOnly value={createdContract.sign_url} className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-left" dir="ltr" />
                <button type="button" onClick={copyLink} className="rounded-xl bg-slate-800 px-4 py-2 font-bold text-white">نسخ الرابط</button>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold">إرسال عبر واتساب (wa.me):</label>
              <div className="flex gap-2">
                <input type="text" value={whatsappPhone} onChange={(e) => setWhatsappPhone(e.target.value)} placeholder="05xxxxxxxx" className="flex-1 rounded-xl border border-slate-300 px-3 py-2" />
                <a href={buildWaLink()} target="_blank" rel="noreferrer" className="rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white">
                  إرسال واتساب
                </a>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={resetAndClose} className="rounded-xl bg-[#1B5E4B] px-5 py-2 font-bold text-white">إنهاء وإغلاق</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
