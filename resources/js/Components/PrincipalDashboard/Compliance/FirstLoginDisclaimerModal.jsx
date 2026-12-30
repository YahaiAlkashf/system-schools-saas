import { useState } from 'react';
import axios from 'axios';
import { router, usePage } from '@inertiajs/react';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function FirstLoginDisclaimerModal() {
  const { props } = usePage();
  const user = props.auth?.user;
  const accepted = props.auth?.compliance_accepted ?? true;

  const [noorRef, setNoorRef] = useState(false);
  const [pdpl, setPdpl] = useState(false);
  const [noDup, setNoDup] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [dismissedLocally, setDismissedLocally] = useState(false);

  if (!user || accepted || dismissedLocally) {
    return null;
  }

  const canSubmit = noorRef && pdpl && noDup && !saving;

  const handleAccept = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    try {
      setSaving(true);
      setError(null);
      await axios.post('/compliance/accept', {
        agreement_type: 'first_login_disclaimer',
        acknowledged_noor_reference: true,
        acknowledged_pdpl: true,
        acknowledged_no_duplication: true,
      });
      setDismissedLocally(true);
      router.reload({ only: ['auth'] });
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر توثيق الإقرار التنظيمي، يرجى المحاولة مرة أخرى.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" dir="rtl">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#1B5E4B] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/images/brand/midrak-logo.jpg" alt="مدراك" className="w-10 h-10 rounded-lg bg-white p-0.5 object-contain" />
            <div>
              <h2 className="text-sm font-bold">إقرار التوافق التنظيمي وإخلاء المسؤولية — منصة مِدراك</h2>
              <p className="text-[11px] text-emerald-100">متطلب إلزامي لمرة واحدة وفق مرجعية الأنظمة الوزارية ونظام حماية البيانات (PDPL)</p>
            </div>
          </div>
          <ShieldCheckIcon className="w-7 h-7 text-emerald-200 shrink-0" />
        </div>

        <form onSubmit={handleAccept} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              {error}
            </div>
          )}

          <p className="text-xs text-[#4A5568] dark:text-[#CBD5E1] leading-relaxed">
            منصة <strong>مِدراك (MIDRAK)</strong> هي بيئة تنظيمية وأتمتة إدارية مساندة للعمل المدرسي، ولا تُعد بديلاً عن الأنظمة الحكومية الرسمية المعتمدة. يرجى تأكيد الإقرارات التالية للمتابعة:
          </p>

          <div className="space-y-2.5">
            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] cursor-pointer">
              <input type="checkbox" checked={noorRef} onChange={(e) => setNoorRef(e.target.checked)} className="mt-0.5 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]" />
              <span className="text-xs text-[#1A202C] dark:text-[#ECEFF4]">
                <strong>1. مرجعية الأنظمة الوزارية:</strong> أُقرّ بأن الأنظمة الرسمية (<strong>نور • مدرستي • فارس • حضوري</strong>) هي المرجع النظامي الحصري للدرجات والشهادات والحضور والقرارات الوظيفية.
              </span>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] cursor-pointer">
              <input type="checkbox" checked={pdpl} onChange={(e) => setPdpl(e.target.checked)} className="mt-0.5 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]" />
              <span className="text-xs text-[#1A202C] dark:text-[#ECEFF4]">
                <strong>2. حماية البيانات الشخصية (PDPL / سدايا):</strong> أتعهد بالحفاظ على سرية بيانات الطلاب والمنسوبين والحالات الصحية والسلوكية وعدم مشاركتها مع غير المخولين.
              </span>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] cursor-pointer">
              <input type="checkbox" checked={noDup} onChange={(e) => setNoDup(e.target.checked)} className="mt-0.5 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]" />
              <span className="text-xs text-[#1A202C] dark:text-[#ECEFF4]">
                <strong>3. مبدأ عدم الازدواجية:</strong> ألتزم باستخدام مِدراك كأداة أتمتة وتنظيم وتوثيق للشواهد والسجلات بما يتكامل مع الأنظمة الرسمية دون تعارض.
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            <button
              type="submit"
              disabled={!canSubmit}
              className="px-5 py-2.5 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              {saving ? 'جارٍ التوثيق...' : 'أوافق وأتعهد بالالتزام — متابعة للنظام'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
