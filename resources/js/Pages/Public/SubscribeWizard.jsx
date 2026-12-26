import { useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { confirmDialog } from '../../Context/ConfirmContext';
import axios from 'axios';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CreditCardIcon,
  DocumentTextIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { useTranslation } from '../../hooks/useTranslation';
import LanguageSwitcher from '../../Components/Common/LanguageSwitcher';
import ComplexBranchesInput from '../../Components/Common/ComplexBranchesInput';

const STAGES = ['روضة', 'ابتدائي', 'متوسط', 'ثانوي', 'مجمع تعليمي (ابتدائي + متوسط + ثانوي)'];

const STEPS = [
  { id: 1, label: 'بيانات المدرسة' },
  { id: 2, label: 'الباقة وكود الخصم' },
  { id: 3, label: 'توقيع العقد الإلكتروني' },
  { id: 4, label: 'الدفع عبر Stripe' },
];

export default function SubscribeWizard({
  plans = [],
  selectedPlanId = null,
  ownerSignature = null,
  ownerName = 'مالك المنصة',
  stripeConfigured = false,
  toolkitLabels = {},
  existingSchool = null,
  user = {},
}) {
  const { dir } = useTranslation();
  const flashError = usePage().props.flash?.error;

  const isExistingSchool = Boolean(existingSchool?.id);
  const [step, setStep] = useState(isExistingSchool ? 2 : 1);
  const [schoolName, setSchoolName] = useState(existingSchool?.name || '');
  const [ministryCode, setMinistryCode] = useState(existingSchool?.ministry_code || '');
  const [isComplex, setIsComplex] = useState(Boolean(existingSchool?.is_complex));
  const [branches, setBranches] = useState([]);
  const [educationType, setEducationType] = useState(existingSchool?.education_type || 'government');
  const [stage, setStage] = useState(existingSchool?.stage || 'ابتدائي');
  const [city, setCity] = useState(existingSchool?.city || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [planId, setPlanId] = useState(selectedPlanId || plans[0]?.id || '');
  const [couponCode, setCouponCode] = useState('');
  const [scheduledPlanId, setScheduledPlanId] = useState(existingSchool?.scheduled_plan_id || null);
  const [scheduledEffectiveAt, setScheduledEffectiveAt] = useState(existingSchool?.scheduled_plan_effective_at || null);
  const [schedulingDowngrade, setSchedulingDowngrade] = useState(false);
  const [successNotice, setSuccessNotice] = useState('');

  const [contractBody, setContractBody] = useState('');
  const [planSnapshot, setPlanSnapshot] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [signatureData, setSignatureData] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [manualSubmitted, setManualSubmitted] = useState(null);
  const [error, setError] = useState(flashError || '');

  const selectedPlan = plans.find((p) => Number(p.id) === Number(planId)) || plans[0] || null;
  const hasActivePaidSchool = Boolean(
    isExistingSchool && existingSchool?.is_active && !existingSchool?.is_trial && existingSchool?.current_plan_id
  );
  const isSelectedCurrentPlan =
    hasActivePaidSchool && selectedPlan && Number(selectedPlan.id) === Number(existingSchool.current_plan_id);
  const isSelectedDowngrade =
    hasActivePaidSchool &&
    selectedPlan &&
    !isSelectedCurrentPlan &&
    Number(selectedPlan.gross_amount) < Number(existingSchool.current_plan_price || 0);
  const isSelectedUpgrade =
    hasActivePaidSchool &&
    selectedPlan &&
    !isSelectedCurrentPlan &&
    Number(selectedPlan.gross_amount) > Number(existingSchool.current_plan_price || 0);
  const prorationCredit = isSelectedUpgrade ? Number(existingSchool?.proration_credit || 0) : 0;
  const estimatedUpgradePayable = isSelectedUpgrade && selectedPlan
    ? Math.max(1, Number(selectedPlan.gross_amount) - prorationCredit)
    : null;
  const downgradeLockedToolkits = isSelectedDowngrade && selectedPlan
    ? (existingSchool?.current_toolkit_keys || [])
        .filter((k) => !(selectedPlan.allowed_toolkit_keys || []).includes(k))
        .map((k) => toolkitLabels[k] || k)
    : [];
  const downgradeExceedsStudents =
    isSelectedDowngrade &&
    selectedPlan?.max_students &&
    Number(existingSchool?.students_count || 0) > Number(selectedPlan.max_students);

  const handleScheduleDowngrade = async () => {
    if (!selectedPlan) return;
    setError('');
    setSuccessNotice('');
    setSchedulingDowngrade(true);
    try {
      const { data } = await axios.post('/subscribe/schedule-downgrade', {
        subscription_plan_id: Number(selectedPlan.id),
      });
      setScheduledPlanId(data.scheduled_plan_id);
      setScheduledEffectiveAt(data.scheduled_plan_effective_at);
      setSuccessNotice(data.message || 'تمت جدولة التحويل للباقة الجديدة بنجاح.');
    } catch (err) {
      setError(err.response?.data?.message || 'تعذّر جدولة التحويل للباقة الأقل.');
    } finally {
      setSchedulingDowngrade(false);
    }
  };

  const handleCancelDowngrade = async () => {
    if (!(await confirmDialog({
      title: 'إلغاء جدولة تغيير الباقة',
      message: 'هل أنت متأكد من إلغاء جدولة التحويل للباقة الجديدة والبقاء على باقتك الحالية؟',
      confirmText: 'نعم، إلغاء الجدولة',
      variant: 'danger',
    }))) return;
    setError('');
    setSuccessNotice('');
    setSchedulingDowngrade(true);
    try {
      const { data } = await axios.delete('/subscribe/schedule-downgrade');
      setScheduledPlanId(null);
      setScheduledEffectiveAt(null);
      setSuccessNotice(data.message || 'تم إلغاء جدولة التحويل.');
    } catch (err) {
      setError(err.response?.data?.message || 'تعذّر إلغاء الجدولة.');
    } finally {
      setSchedulingDowngrade(false);
    }
  };

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) * canvas.width) / rect.width,
      y: ((clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1B5E4B';
    drawingRef.current = true;
  };

  const draw = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (canvasRef.current) {
      setSignatureData(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    canvasRef.current.getContext('2d').clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setSignatureData('');
  };

  const goToStep2 = () => {
    setError('');
    if (!schoolName.trim() || !city.trim()) {
      setError('يرجى إدخال اسم المدرسة والمدينة/المنطقة قبل المتابعة.');
      return;
    }
    setStep(2);
  };

  const goToStep3 = async () => {
    setError('');
    if (!planId) {
      setError('يرجى اختيار باقة اشتراك.');
      return;
    }
    setLoadingPreview(true);
    try {
      const { data } = await axios.post('/subscribe/preview-contract', {
        school_name: schoolName,
        education_type: educationType,
        stage,
        city,
        phone: phone || null,
        subscription_plan_id: Number(planId),
        coupon_code: couponCode || null,
      });
      setContractBody(data.rendered_body || '');
      setPlanSnapshot(data.plan_snapshot || null);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر معاينة العقد الإلكتروني.');
    } finally {
      setLoadingPreview(false);
    }
  };

  const goToStep4 = () => {
    setError('');
    if (!signatureData) {
      setError('يرجى رسم توقيعك الإلكتروني داخل المربع للموافقة على العقد قبل الانتقال للدفع.');
      return;
    }
    setStep(4);
  };

  const handleStripePay = async () => {
    setError('');
    setSubmitting(true);
    try {
      const { data } = await axios.post('/subscribe/checkout', {
        school_name: schoolName,
        ministry_code: ministryCode.trim() || null,
        is_complex: isComplex,
        branches: isComplex ? branches.filter((b) => String(b.name || '').trim() !== '') : [],
        education_type: educationType,
        stage,
        city,
        phone: phone || null,
        subscription_plan_id: Number(planId),
        coupon_code: couponCode || null,
        signature_data: signatureData,
      });
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
        return;
      }
      if (data.pending_owner_activation || data.mode === 'manual') {
        setManualSubmitted({
          contract_number: data.contract_number,
          message: data.message,
        });
        setSubmitting(false);
      }
    } catch (err) {
      const firstErr = err.response?.data?.errors && Object.values(err.response.data.errors)[0]?.[0];
      setError(firstErr || err.response?.data?.message || 'تعذر بدء عملية الدفع عبر Stripe.');
      setSubmitting(false);
    }
  };

  return (
    <div dir={dir} className="min-h-screen bg-[#F7F9FB] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4]">
      <Head title="الاشتراك وتفعيل المدرسة — منصة مِدراك" />

      {/* Top Bar */}
      <header className="bg-white dark:bg-[#1C2024] border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] text-white flex items-center justify-center font-black">
              م
            </div>
            <div>
              <div className="text-sm font-black text-[#1B5E4B] dark:text-[#7AC7AE]">اشتراك مدرسة جديدة</div>
              <div className="text-[11px] text-[#5A6577]">الحساب المسجّل: {user.name} ({user.email})</div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              href="/dashboard"
              className="px-3 py-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] text-xs font-bold"
            >
              لوحة التحكم
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <div
                key={s.id}
                className={`rounded-xl border px-3 py-2.5 flex items-center gap-2 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#1B5E4B] text-white border-[#1B5E4B]'
                    : done
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-white dark:bg-[#1C2024] text-[#7A869A] border-[#E2E6EC] dark:border-[#2B3036]'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center text-[11px] shrink-0">
                  {done ? '✓' : s.id}
                </span>
                <span className="truncate">{s.label}</span>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs font-bold text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {successNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2">
            <span>✓ {successNotice}</span>
            <Link href="/principal/dashboard" className="underline">العودة للوحة التحكم</Link>
          </div>
        )}

        {isExistingSchool && (
          <div className="rounded-xl border border-[#C6DED4] dark:border-[#2C4B40] bg-[#EEF5F2]/80 dark:bg-[#1F332C]/40 px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
                إدارة اشتراك مدرستك الحالية: {existingSchool.name}
              </span>
              <span className="text-[#4A5568] dark:text-[#CBD5E1] ms-2">
                {existingSchool.current_plan_name ? `• الباقة الحالية: ${existingSchool.current_plan_name}` : ''}
                {existingSchool.ends_at ? ` • تنتهي في: ${existingSchool.ends_at}` : ''}
              </span>
            </div>
            {scheduledPlanId && (
              <button
                type="button"
                disabled={schedulingDowngrade}
                onClick={handleCancelDowngrade}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#14171A] border border-rose-300 text-rose-700 text-[11px] font-bold cursor-pointer"
              >
                إلغاء التحويل المجدول ({scheduledEffectiveAt})
              </button>
            )}
          </div>
        )}

        {/* Step Card */}
        <div className="rounded-2xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] p-6 shadow-xs space-y-5">
          {/* STEP 1: School Details */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-black">1. بيانات المدرسة الأساسية</h2>
                <p className="text-xs text-[#5A6577] mt-0.5">
                  سيتم ربط هذه المدرسة بحسابك الحالي كمدير مدرسة فور إتمام الدفع.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold mb-1">اسم المدرسة الأساسي *</label>
                  <input
                    type="text"
                    required
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="مثال: متوسطة وثانوية الرواد الأهلية"
                    className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">الرقم الوزاري للمدرسة</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={ministryCode}
                    onChange={(e) => setMinistryCode(e.target.value)}
                    placeholder="مثال: 441205"
                    className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3.5 py-2.5 font-mono text-right"
                  />
                </div>

                <div className="sm:col-span-2">
                  <ComplexBranchesInput
                    idPrefix="subscribe"
                    isComplex={isComplex}
                    onToggleComplex={setIsComplex}
                    branches={branches}
                    onChangeBranches={setBranches}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">نوع التعليم *</label>
                  <select
                    value={educationType}
                    onChange={(e) => setEducationType(e.target.value)}
                    className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3.5 py-2.5 font-semibold"
                  >
                    <option value="government">حكومي</option>
                    <option value="private">أهلي</option>
                    <option value="international">عالمي (اللغة الإنجليزية افتراضياً)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">المرحلة التعليمية *</label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3.5 py-2.5 font-semibold"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">المدينة / المنطقة *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="مثال: الرياض"
                    className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">رقم جوال مدير المدرسة / التواصل</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    dir="ltr"
                    className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3.5 py-2.5 font-mono text-right"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={goToStep2}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-extrabold cursor-pointer"
                >
                  <span>التالي: اختيار الباقة</span>
                  <ArrowLeftIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Plan & Coupon */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-black">2. اختيار الباقة وكود الخصم</h2>
                <p className="text-xs text-[#5A6577] mt-0.5">
                  اختر باقة الاشتراك المناسبة لمدرستك، ويمكنك إدخال كود خصم إن وجد.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {plans.map((p) => {
                  const active = Number(planId) === Number(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlanId(p.id)}
                      className={`text-right rounded-xl border p-4 transition-all cursor-pointer ${
                        active
                          ? 'border-[#1B5E4B] bg-[#EEF5F2]/60 dark:bg-[#1F332C]/40 ring-2 ring-[#1B5E4B]/20'
                          : 'border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-sm">{p.name}</span>
                        <span className="text-[11px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                          {p.billing_cycle_label}
                        </span>
                      </div>
                      <div className="mt-2 flex items-baseline gap-1.5">
                        <span className="text-xl font-black">{Number(p.gross_amount).toLocaleString()}</span>
                        <span className="text-xs text-[#5A6577]">ر.س</span>
                        <span className="text-[10.5px] text-[#7A869A] ms-1">
                          ({p.vat_enabled ? `شامل ضريبة ${p.vat_rate}%` : 'بدون ضريبة'})
                        </span>
                      </div>
                      <div className="mt-2 text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                        {p.toolkits_count} حقيبة • الطلاب: {p.max_students ?? 'غير محدود'} • AI: {p.ai_monthly_limit ?? 'غير محدود'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="max-w-xs text-xs">
                <label className="block font-bold mb-1">كود الخصم (اختياري)</label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="مثال: WELCOME15"
                  dir="ltr"
                  className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3.5 py-2 font-mono uppercase text-right"
                />
              </div>

              {/* Proration Credit Notice for Upgrades */}
              {isSelectedUpgrade && prorationCredit > 0 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 p-3.5 text-xs space-y-1">
                  <div className="font-extrabold text-emerald-800 dark:text-emerald-200">
                    ترقية فورية مع خصم رصيد الأيام المتبقية (Proration)
                  </div>
                  <div className="text-emerald-700 dark:text-emerald-300">
                    سعر الباقة الجديدة: <strong>{Number(selectedPlan.gross_amount).toLocaleString()} ر.س</strong> — خصم الرصيد المتبقي: <strong>{prorationCredit.toLocaleString()} ر.س</strong> ⟵ المبلغ التقريبي المطلوب دفعه الآن: <strong>{estimatedUpgradePayable?.toLocaleString()} ر.س</strong>.
                  </div>
                </div>
              )}

              {/* Scheduled Downgrade Impact Notice (Zero Data Loss Guarantee) */}
              {isSelectedDowngrade && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs space-y-2">
                  <div className="font-extrabold text-amber-900 dark:text-amber-200">
                    التحويل لباقة أقل سيتم جدولته تلقائياً عند نهاية فترتك الحالية ({existingSchool?.ends_at || 'نهاية الاشتراك'})
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-amber-800 dark:text-amber-300">
                    <li><strong>لن يتم حذف أي بيانات</strong> من طلابك أو معلميك أو سجلاتك عند التحويل.</li>
                    {downgradeExceedsStudents && (
                      <li>
                        لديك حالياً <strong>{existingSchool.students_count} طالب</strong>، بينما حد الباقة الجديدة هو <strong>{selectedPlan.max_students} طالب</strong>؛ ستبقى بيانات جميع الطلاب محفوظة وقابلة للعرض والتصدير، لكن سيتوقف إضافة طلاب جدد حتى الترقية أو الأرشفة.
                      </li>
                    )}
                    {downgradeLockedToolkits.length > 0 && (
                      <li>
                        الحقائب التي ستُغلق مؤقتاً مع بقاء بياناتها محفوظة: <strong>{downgradeLockedToolkits.join('، ')}</strong>.
                      </li>
                    )}
                  </ul>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                {!isExistingSchool ? (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#D4DAE2] text-xs font-bold cursor-pointer"
                  >
                    <ArrowRightIcon className="w-4 h-4" />
                    <span>السابق</span>
                  </button>
                ) : (
                  <Link
                    href="/principal/dashboard"
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#D4DAE2] text-xs font-bold"
                  >
                    العودة للوحة التحكم
                  </Link>
                )}

                {isSelectedCurrentPlan ? (
                  <span className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    أنت مشترك حالياً في هذه الباقة ✓
                  </span>
                ) : isSelectedDowngrade ? (
                  <button
                    type="button"
                    disabled={schedulingDowngrade}
                    onClick={handleScheduleDowngrade}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer"
                  >
                    <span>
                      {schedulingDowngrade
                        ? 'جاري الجدولة...'
                        : Number(scheduledPlanId) === Number(selectedPlan?.id)
                          ? 'تمت جدولة التحويل لهذه الباقة ✓'
                          : 'تأكيد جدولة التحويل عند نهاية الفترة'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={loadingPreview}
                    onClick={goToStep3}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer"
                  >
                    <DocumentTextIcon className="w-4 h-4" />
                    <span>
                      {loadingPreview
                        ? 'جاري تجهيز العقد...'
                        : isSelectedUpgrade
                          ? 'التالي: معاينة العقد ودفع فرق الترقية'
                          : 'التالي: معاينة وتوقيع العقد'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Contract Preview & E-Signature */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-black">3. مراجعة وتوقيع العقد الإلكتروني</h2>
                <p className="text-xs text-[#5A6577] mt-0.5">
                  اقرأ بنود العقد الإلكتروني بعناية ثم وقّع داخل المربع للمتابعة إلى بوابة الدفع Stripe.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 max-h-64 overflow-y-auto text-xs whitespace-pre-wrap leading-relaxed">
                {contractBody}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Owner Signature */}
                <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] p-4 text-center space-y-2">
                  <div className="text-xs font-bold text-[#1B5E4B]">توقيع المالك (الطرف الأول)</div>
                  <div className="text-[11px] text-[#5A6577]">{ownerName}</div>
                  {ownerSignature ? (
                    <img src={ownerSignature} alt="توقيع المالك" className="h-20 mx-auto object-contain" />
                  ) : (
                    <div className="h-20 flex items-center justify-center text-[11px] text-[#9AA3AF]">
                      معتمد إلكترونياً من إدارة المنصة
                    </div>
                  )}
                </div>

                {/* Principal Signature Pad */}
                <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1B5E4B]">توقيع مدير المدرسة (الطرف الثاني) *</span>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                      مسح
                    </button>
                  </div>
                  <canvas
                    ref={canvasRef}
                    width={420}
                    height={120}
                    onMouseDown={startDraw}
                    onMouseMove={draw}
                    onMouseUp={stopDraw}
                    onMouseLeave={stopDraw}
                    onTouchStart={startDraw}
                    onTouchMove={draw}
                    onTouchEnd={stopDraw}
                    className="w-full h-28 rounded-lg border-2 border-dashed border-[#CBD5E1] bg-white touch-none cursor-crosshair"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#D4DAE2] text-xs font-bold cursor-pointer"
                >
                  <ArrowRightIcon className="w-4 h-4" />
                  <span>السابق</span>
                </button>
                <button
                  type="button"
                  onClick={goToStep4}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-extrabold cursor-pointer"
                >
                  <span>التالي: وسيلة الدفع (Stripe)</span>
                  <ArrowLeftIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Stripe Payment Gateway */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-black">4. الدفع الإلكتروني عبر بوابة Stripe</h2>
                <p className="text-xs text-[#5A6577] mt-0.5">
                  بمجرد إتمام الدفع عبر Stripe سيتم تفعيل مدرستك تلقائياً وإصدار فاتورة ZATCA وتحويلك مباشرة للوحة التحكم.
                </p>
              </div>

              {/* Order Summary */}
              <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5A6577]">المدرسة:</span>
                  <span className="font-bold">{schoolName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A6577]">الباقة:</span>
                  <span className="font-bold">{planSnapshot?.name || selectedPlan?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A6577]">الصافي بعد الخصم:</span>
                  <span className="font-mono font-bold">{Number(planSnapshot?.net_amount ?? 0).toFixed(2)} ر.س</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A6577]">ضريبة القيمة المضافة ({planSnapshot?.vat_rate ?? 0}%):</span>
                  <span className="font-mono font-bold">{Number(planSnapshot?.vat_amount ?? 0).toFixed(2)} ر.س</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#D4DAE2] dark:border-[#2B3036] text-sm font-black text-[#1B5E4B] dark:text-[#7AC7AE]">
                  <span>الإجمالي المستحق للدفع:</span>
                  <span className="font-mono">{Number(planSnapshot?.gross_amount ?? 0).toFixed(2)} ر.س</span>
                </div>
              </div>

              {/* Payment / Manual Activation Card */}
              {manualSubmitted ? (
                <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-extrabold text-sm">
                    <CheckCircleIcon className="w-5 h-5" />
                    <span>تم استلام طلب الاشتراك وتوثيق العقد بنجاح</span>
                  </div>
                  <p className="text-xs text-emerald-900/90 dark:text-emerald-200/90 leading-relaxed">
                    {manualSubmitted.message}
                  </p>
                  {manualSubmitted.contract_number && (
                    <div className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                      رقم العقد المرجعي: {manualSubmitted.contract_number}
                    </div>
                  )}
                  <div className="pt-2">
                    <Link
                      href="/"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#144739] text-white text-xs font-bold"
                    >
                      العودة للصفحة الرئيسية
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className={`rounded-xl border-2 p-4 flex flex-wrap items-center justify-between gap-3 ${
                    stripeConfigured
                      ? 'border-[#635BFF]/40 bg-[#635BFF]/5'
                      : 'border-[#1B5E4B]/40 bg-[#1B5E4B]/5'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-xl text-white flex items-center justify-center font-black text-sm ${
                        stripeConfigured ? 'bg-[#635BFF]' : 'bg-[#1B5E4B]'
                      }`}>
                        {stripeConfigured ? 'S' : 'م'}
                      </div>
                      <div>
                        <div className="text-sm font-extrabold flex items-center gap-2">
                          <span>{stripeConfigured ? 'Stripe Checkout' : 'التفعيل اليدوي عبر إدارة المنصة'}</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            {stripeConfigured ? 'وضع الدفع الفعلي' : 'تفعيل بواسطة المالك'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5A6577] mt-0.5">
                          {stripeConfigured
                            ? 'الدفع بالبطاقات الائتمانية (Visa / Mastercard / Apple Pay) عبر بوابة Stripe المشفّرة.'
                            : 'سيتم إرسال العقد الموقّع وطلب الاشتراك مباشرةً لإدارة المنصة لمراجعته وتفعيل مدرستك يدوياً.'}
                        </p>
                      </div>
                    </div>
                    <div className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      stripeConfigured ? 'text-[#635BFF]' : 'text-[#1B5E4B]'
                    }`}>
                      <LockClosedIcon className="w-4 h-4" />
                      <span>{stripeConfigured ? 'تشفير SSL 256-bit' : 'توثيق رسمي معتمد'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#D4DAE2] text-xs font-bold cursor-pointer"
                    >
                      <ArrowRightIcon className="w-4 h-4" />
                      <span>السابق</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleStripePay}
                      className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl disabled:opacity-50 text-white text-xs font-extrabold shadow-sm cursor-pointer ${
                        stripeConfigured
                          ? 'bg-[#635BFF] hover:bg-[#5248E5]'
                          : 'bg-[#1B5E4B] hover:bg-[#144739]'
                      }`}
                    >
                      <CreditCardIcon className="w-4 h-4" />
                      <span>
                        {submitting
                          ? (stripeConfigured ? 'جاري التحويل إلى Stripe...' : 'جاري إرسال طلب الاشتراك...')
                          : (stripeConfigured ? 'الدفع عبر Stripe وتفعيل المدرسة' : 'تأكيد العقد وإرسال طلب التفعيل للمالك')}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-4 text-[11px] text-[#7A869A]">
          <span className="inline-flex items-center gap-1"><ShieldCheckIcon className="w-4 h-4 text-[#1B5E4B]" /> عقد إلكتروني موثّق ومجمّد</span>
          <span className="inline-flex items-center gap-1"><CheckCircleIcon className="w-4 h-4 text-[#1B5E4B]" /> تفعيل فوري بعد الدفع</span>
        </div>
      </main>
    </div>
  );
}
