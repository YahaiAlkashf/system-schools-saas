import { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
  CheckCircleIcon,
  PlusIcon,
  ShieldCheckIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import SignaturePad from '../../Components/PrincipalDashboard/Common/SignaturePad';

const inputClass =
  'w-full px-3 py-2 rounded-lg border border-[#D4DAE2] bg-white text-xs text-[#1A202C] focus:outline-none focus:border-[#1B5E4B]';
const labelClass = 'block text-xs font-semibold text-[#374151] mb-1';

export default function StudentIntakeForm({ intake, school }) {
  const initialPayload = intake.payload || {};

  const [studentName, setStudentName] = useState(intake.student_name || '');
  const [grade, setGrade] = useState(intake.grade || '');
  const [classroom, setClassroom] = useState(intake.classroom || '');
  const [guardianName, setGuardianName] = useState(intake.guardian_name || '');
  const [parentPhone, setParentPhone] = useState(intake.parent_phone || '');

  const [payload, setPayload] = useState({
    national_id: initialPayload.national_id || '',
    birth_date: initialPayload.birth_date || '',
    nationality: initialPayload.nationality || 'سعودي',
    guardian_relation: initialPayload.guardian_relation || 'الأب',
    emergency_phone: initialPayload.emergency_phone || '',
    address: initialPayload.address || '',
    transport_type: initialPayload.transport_type || 'خاص مع ولي الأمر',
    authorized_pickups: Array.isArray(initialPayload.authorized_pickups)
      ? initialPayload.authorized_pickups
      : [{ name: '', relation: '', phone: '' }],
    lives_with: initialPayload.lives_with || 'الوالدين معاً',
    family_members_count: initialPayload.family_members_count || '',
    economic_status: initialPayload.economic_status || 'جيد ومستقر',
    financial_needs: initialPayload.financial_needs || '',
    health_status: initialPayload.health_status || 'سليم ولله الحمد',
    chronic_diseases: initialPayload.chronic_diseases || '',
    medications: initialPayload.medications || '',
    psychological_notes: initialPayload.psychological_notes || '',
    academic_level: initialPayload.academic_level || 'جيد جداً',
    learning_difficulties: initialPayload.learning_difficulties || '',
    talents_hobbies: initialPayload.talents_hobbies || '',
    parent_general_notes: initialPayload.parent_general_notes || '',
  });

  const [signatureData, setSignatureData] = useState(intake.parent_signature || null);
  const [pledgeAccepted, setPledgeAccepted] = useState(Boolean(intake.submitted_at));
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const updateField = (key, value) => {
    setPayload((prev) => ({ ...prev, [key]: value }));
  };

  const updatePickup = (idx, key, value) => {
    setPayload((prev) => {
      const next = [...prev.authorized_pickups];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, authorized_pickups: next };
    });
  };

  const addPickup = () => {
    setPayload((prev) => ({
      ...prev,
      authorized_pickups: [...prev.authorized_pickups, { name: '', relation: '', phone: '' }],
    }));
  };

  const removePickup = (idx) => {
    setPayload((prev) => ({
      ...prev,
      authorized_pickups: prev.authorized_pickups.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pledgeAccepted) {
      setError('يرجى الموافقة على الإقرار بصحة البيانات قبل الإرسال.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await axios.post(`/intake/${intake.token}`, {
        student_name: studentName,
        grade,
        classroom,
        guardian_name: guardianName,
        parent_phone: parentPhone,
        payload,
        parent_signature: signatureData,
      });
      setSubmitted(true);
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstErr = errors ? Object.values(errors).flat()[0] : null;
      setError(firstErr || err.response?.data?.message || 'حدث خطأ أثناء إرسال الاستمارة.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F7FA] py-6 px-4 text-[#1A202C]">
      <Head title={`استمارة بيانات الطالب الشاملة - ${school.name}`} />

      <div className="max-w-3xl mx-auto space-y-5">
        {/* Official Header */}
        <div className="bg-[#1B5E4B] text-white rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="text-[11px] opacity-85">المملكة العربية السعودية • وزارة التعليم • التوجيه الطلابي</div>
              <h1 className="text-lg font-bold mt-1">استمارة بيانات الطالب الشاملة (ولي الأمر)</h1>
              <div className="text-xs opacity-90 mt-0.5">
                {school.name} {school.stage ? `• ${school.stage}` : ''} {school.city ? `• ${school.city}` : ''}
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 text-xs font-semibold">
              <ShieldCheckIcon className="w-4 h-4" />
              <span>بيانات سرية ومحميّة</span>
            </div>
          </div>
        </div>

        {intake.is_locked ? (
          <div className="bg-white border border-[#E2E6EC] rounded-xl p-8 text-center space-y-3">
            <CheckCircleIcon className="w-12 h-12 text-[#1B5E4B] mx-auto" />
            <h2 className="text-base font-bold text-[#1A202C]">تم اعتماد هذه الاستمارة من الموجّه الطلابي</h2>
            <p className="text-xs text-[#5A6577]">
              شكراً لتعاونكم، تم استلام واعتماد بيانات الطالب ({studentName}) بنجاح ولا يمكن تعديلها حالياً.
            </p>
          </div>
        ) : submitted ? (
          <div className="bg-white border border-[#BFE0D2] rounded-xl p-8 text-center space-y-3">
            <CheckCircleIcon className="w-12 h-12 text-[#1B5E4B] mx-auto" />
            <h2 className="text-base font-bold text-[#1B5E4B]">تم إرسال الاستمارة بنجاح</h2>
            <p className="text-xs text-[#4A5568] leading-6">
              شكراً لتعاونكم يا ولي أمر الطالب <strong>{studentName}</strong>. وصلت الاستمارة بنجاح إلى الموجّه الطلابي في{' '}
              <strong>{school.name}</strong> للمراجعة والاعتماد بسرية تامة.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}

            {/* Section 1: Basic Info */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1B5E4B] border-b border-[#E2E6EC] pb-2">
                القسم الأول: البيانات الأساسية للطالب
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>اسم الطالب الرباعي *</label>
                  <input type="text" required value={studentName} onChange={(e) => setStudentName(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>رقم الهوية / الإقامة</label>
                  <input type="text" value={payload.national_id} onChange={(e) => updateField('national_id', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>الصف الدراسي</label>
                  <input type="text" value={grade} onChange={(e) => setGrade(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>الفصل</label>
                  <input type="text" value={classroom} onChange={(e) => setClassroom(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>تاريخ الميلاد</label>
                  <input type="date" value={payload.birth_date} onChange={(e) => updateField('birth_date', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>الجنسية</label>
                  <input type="text" value={payload.nationality} onChange={(e) => updateField('nationality', e.target.value)} className={inputClass} />
                </div>
              </div>
            </section>

            {/* Section 2: Guardian, Emergency & Authorized Pickups */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1B5E4B] border-b border-[#E2E6EC] pb-2">
                القسم الثاني: بيانات ولي الأمر والتواصل والطوارئ
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>اسم ولي الأمر *</label>
                  <input type="text" required value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>صلة القرابة</label>
                  <select value={payload.guardian_relation} onChange={(e) => updateField('guardian_relation', e.target.value)} className={inputClass}>
                    <option value="الأب">الأب</option>
                    <option value="الأم">الأم</option>
                    <option value="الأخ">الأخ</option>
                    <option value="الجد / العم">الجد / العم</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>جوال ولي الأمر *</label>
                  <input type="text" required value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} className={inputClass} placeholder="05xxxxxxxx" />
                </div>
                <div>
                  <label className={labelClass}>رقم جوال الطوارئ</label>
                  <input type="text" value={payload.emergency_phone} onChange={(e) => updateField('emergency_phone', e.target.value)} className={inputClass} placeholder="05xxxxxxxx" />
                </div>
                <div>
                  <label className={labelClass}>وسيلة النقل المدرسي</label>
                  <select value={payload.transport_type} onChange={(e) => updateField('transport_type', e.target.value)} className={inputClass}>
                    <option value="خاص مع ولي الأمر">خاص مع ولي الأمر</option>
                    <option value="نقل مدرسي (حافلة)">نقل مدرسي (حافلة)</option>
                    <option value="سيراً على الأقدام">سيراً على الأقدام</option>
                    <option value="سائق خاص">سائق خاص</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>الحي / العنوان السكني</label>
                  <input type="text" value={payload.address} onChange={(e) => updateField('address', e.target.value)} className={inputClass} />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#374151]">المفوّضون باستلام الطالب عند الانصراف أو الطوارئ</span>
                  <button
                    type="button"
                    onClick={addPickup}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EEF5F2] text-[#1B5E4B] text-[11px] font-semibold cursor-pointer"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                    <span>إضافة مفوّض</span>
                  </button>
                </div>
                {payload.authorized_pickups.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-7 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="الاسم"
                      value={item.name}
                      onChange={(e) => updatePickup(idx, 'name', e.target.value)}
                      className={`${inputClass} sm:col-span-3`}
                    />
                    <input
                      type="text"
                      placeholder="القرابة"
                      value={item.relation}
                      onChange={(e) => updatePickup(idx, 'relation', e.target.value)}
                      className={`${inputClass} sm:col-span-2`}
                    />
                    <div className="flex items-center gap-1 sm:col-span-2">
                      <input
                        type="text"
                        placeholder="الجوال"
                        value={item.phone}
                        onChange={(e) => updatePickup(idx, 'phone', e.target.value)}
                        className={inputClass}
                      />
                      {payload.authorized_pickups.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePickup(idx)}
                          className="p-2 rounded bg-[#FEF2F2] text-[#B91C1C] cursor-pointer shrink-0"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: Social & Economic */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1B5E4B] border-b border-[#E2E6EC] pb-2">
                القسم الثالث: الحالة الاجتماعية والأسرية والاقتصادية (سري)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>يقيم الطالب مع</label>
                  <select value={payload.lives_with} onChange={(e) => updateField('lives_with', e.target.value)} className={inputClass}>
                    <option value="الوالدين معاً">الوالدين معاً</option>
                    <option value="الأب فقط">الأب فقط</option>
                    <option value="الأم فقط">الأم فقط</option>
                    <option value="أحد الأقارب">أحد الأقارب</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>عدد أفراد الأسرة</label>
                  <input type="number" value={payload.family_members_count} onChange={(e) => updateField('family_members_count', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>الوضع الاقتصادي للأسرة</label>
                  <select value={payload.economic_status} onChange={(e) => updateField('economic_status', e.target.value)} className={inputClass}>
                    <option value="ممتاز">ممتاز</option>
                    <option value="جيد ومستقر">جيد ومستقر</option>
                    <option value="متوسط">متوسط</option>
                    <option value="محدود الدخل / مستفيد ضمان">محدود الدخل / مستفيد ضمان</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>احتياجات الطالب الفعلية (إن وجدت)</label>
                  <input type="text" placeholder="مثال: حقيبة مدرسية، كسوة، دعم مقصف..." value={payload.financial_needs} onChange={(e) => updateField('financial_needs', e.target.value)} className={inputClass} />
                </div>
              </div>
            </section>

            {/* Section 4: Health & Psychological */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1B5E4B] border-b border-[#E2E6EC] pb-2">
                القسم الرابع: الحالة الصحية والنفسية (سري)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>الحالة الصحية العامة</label>
                  <input type="text" value={payload.health_status} onChange={(e) => updateField('health_status', e.target.value)} className={inputClass} placeholder="مثال: سليم / ربو / سكري / حساسية..." />
                </div>
                <div>
                  <label className={labelClass}>الأمراض المزمنة أو الحساسية</label>
                  <input type="text" value={payload.chronic_diseases} onChange={(e) => updateField('chronic_diseases', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>الأدوية التي يتناولها الطالب</label>
                  <input type="text" value={payload.medications} onChange={(e) => updateField('medications', e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>ملاحظات نفسية أو سلوكية (إن وجدت)</label>
                  <input type="text" value={payload.psychological_notes} onChange={(e) => updateField('psychological_notes', e.target.value)} className={inputClass} placeholder="خجل، قلق، تشتت انتباه..." />
                </div>
              </div>
            </section>

            {/* Section 5: Academic & Talents */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#1B5E4B] border-b border-[#E2E6EC] pb-2">
                القسم الخامس: المستوى الدراسي والمواهب
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>المستوى الدراسي العام</label>
                  <select value={payload.academic_level} onChange={(e) => updateField('academic_level', e.target.value)} className={inputClass}>
                    <option value="ممتاز">ممتاز</option>
                    <option value="جيد جداً">جيد جداً</option>
                    <option value="جيد">جيد</option>
                    <option value="يحتاج متابعة ودعم">يحتاج متابعة ودعم</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>صعوبات تعلم أو مواد تحتاج دعم</label>
                  <input type="text" value={payload.learning_difficulties} onChange={(e) => updateField('learning_difficulties', e.target.value)} className={inputClass} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>المواهب والهوايات والأنشطة المفضلة</label>
                  <input type="text" value={payload.talents_hobbies} onChange={(e) => updateField('talents_hobbies', e.target.value)} className={inputClass} placeholder="الإلقاء، الرسم، البرمجة، الرياضة، حفظ القرآن..." />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>ملاحظات إضافية من ولي الأمر للموجّه الطلابي</label>
                  <textarea rows={3} value={payload.parent_general_notes} onChange={(e) => updateField('parent_general_notes', e.target.value)} className={inputClass} />
                </div>
              </div>
            </section>

            {/* Section 6: Pledge & Signature */}
            <section className="bg-white border border-[#E2E6EC] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#1B5E4B] border-b border-[#E2E6EC] pb-2">
                القسم السادس: الإقرار والتوقيع اليدوي لولي الأمر
              </h2>

              <label className="flex items-start gap-2.5 text-xs text-[#374151] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pledgeAccepted}
                  onChange={(e) => setPledgeAccepted(e.target.checked)}
                  className="mt-0.5 rounded text-[#1B5E4B]"
                />
                <span>
                  أقرّ أنا ولي أمر الطالب بأن جميع البيانات المدوّنة أعلاه صحيحة ومحدّثة، وأوافق على استخدامها من قِبل التوجيه الطلابي بالمدرسة لما فيه مصلحة الطالب بسرية تامة.
                </span>
              </label>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#374151]">توقيع ولي الأمر (ارسم التوقيع ثم اضغط تطبيق):</div>
                {signatureData && (
                  <div className="p-2 rounded border border-[#E2E6EC] bg-[#F7F8FA] inline-block">
                    <img src={signatureData} alt="توقيع ولي الأمر" className="max-h-16 object-contain" />
                  </div>
                )}
                <SignaturePad
                  compact
                  height={130}
                  saveLabel="تطبيق التوقيع على الاستمارة"
                  onSave={(dataUrl) => setSignatureData(dataUrl)}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'جاري إرسال الاستمارة...' : 'إرسال الاستمارة للموجّه الطلابي'}
              </button>
            </section>
          </form>
        )}
      </div>
    </div>
  );
}
