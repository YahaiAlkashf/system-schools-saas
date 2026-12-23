import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  CheckCircleIcon,
  ClipboardDocumentIcon,
  PaperAirplaneIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const INQUIRY_TYPES = [
  { value: 'full_day_absence', label: 'غياب يوم كامل' },
  { value: 'morning_lateness', label: 'تأخر صباحي' },
  { value: 'class_lateness', label: 'تأخر / غياب عن حصة' },
];

export default function SendAbsenceInquiryModal({
  open,
  onClose,
  teacher = null,
  defaultType = 'full_day_absence',
  defaultDate = '',
  defaultPeriod = '',
  defaultSubject = '',
  apiBase = '/vice-principal/absence-inquiries',
  onCreated = null,
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [inquiryType, setInquiryType] = useState(defaultType);
  const [incidentDate, setIncidentDate] = useState(defaultDate || today);
  const [periodNumber, setPeriodNumber] = useState(defaultPeriod ? String(defaultPeriod) : '');
  const [subjectName, setSubjectName] = useState(defaultSubject || '');
  const [teacherPhone, setTeacherPhone] = useState(teacher?.phone || '');
  const [vpInitialNotes, setVpInitialNotes] = useState('');
  const [sendWhatsapp, setSendWhatsapp] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setInquiryType(defaultType || 'full_day_absence');
      setIncidentDate(defaultDate || today);
      setPeriodNumber(defaultPeriod ? String(defaultPeriod) : '');
      setSubjectName(defaultSubject || '');
      setTeacherPhone(teacher?.phone || '');
      setVpInitialNotes('');
      setSendWhatsapp(true);
      setError('');
      setResult(null);
      setCopied(false);
    }
  }, [open, teacher, defaultType, defaultDate, defaultPeriod, defaultSubject, today]);

  if (!open || !teacher) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data } = await axios.post(apiBase, {
        teacher_id: teacher.id,
        inquiry_type: inquiryType,
        incident_date: incidentDate,
        period_number: periodNumber ? Number(periodNumber) : null,
        subject_name: subjectName || null,
        teacher_phone: teacherPhone || null,
        vp_initial_notes: vpInitialNotes || null,
        send_whatsapp: sendWhatsapp,
      });
      setResult(data);
      if (onCreated) onCreated(data.inquiry);
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر إرسال استفسار الغياب، يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.public_url) return;
    try {
      await navigator.clipboard.writeText(result.public_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ignored
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" dir="rtl">
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]">
          <div>
            <h3 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
              إرسال استفسار غياب / تأخر للمعلم
            </h3>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              المعلم: <span className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{teacher.name}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#5A6577] hover:bg-[#E2E6EC] dark:hover:bg-[#2B3036] cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs">
                <CheckCircleIcon className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">{result.message}</p>
                  <p className="text-[11px] opacity-90">
                    رقم الاستفسار: <span className="font-mono font-bold">{result.inquiry?.inquiry_number}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1]">
                  رابط كتابة العذر للمعلم (بدون تسجيل دخول)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={result.public_url || ''}
                    className="flex-1 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-mono"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-[#1F3A5F] text-white text-xs font-bold cursor-pointer"
                  >
                    <ClipboardDocumentIcon className="w-4 h-4" />
                    <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <a
                  href={result.wa_me_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold"
                >
                  <PaperAirplaneIcon className="w-4 h-4" />
                  <span>فتح وإرسال عبر واتساب (wa.me)</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1] cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                    نوع الاستفسار
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
                  >
                    {INQUIRY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                    تاريخ الواقعة
                  </label>
                  <input
                    type="date"
                    required
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
                  />
                </div>
              </div>

              {inquiryType === 'class_lateness' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                      رقم الحصة
                    </label>
                    <select
                      value={periodNumber}
                      onChange={(e) => setPeriodNumber(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
                    >
                      <option value="">غير محدد</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          الحصة {n}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                      المادة (اختياري)
                    </label>
                    <input
                      type="text"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder="مثال: الرياضيات"
                      className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                  رقم جوال المعلم (للإرسال عبر واتساب)
                </label>
                <input
                  type="text"
                  value={teacherPhone}
                  onChange={(e) => setTeacherPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  dir="ltr"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-mono text-right"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                  ملاحظة الوكيل للمعلم (اختياري)
                </label>
                <textarea
                  rows={2}
                  value={vpInitialNotes}
                  onChange={(e) => setVpInitialNotes(e.target.value)}
                  placeholder="مثال: لوحظ التأخر عن الحصة الثانية لمدة 15 دقيقة..."
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4A5568] dark:text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendWhatsapp}
                  onChange={(e) => setSendWhatsapp(e.target.checked)}
                  className="rounded border-[#D4DAE2] text-[#1B5E4B] focus:ring-[#1B5E4B]"
                />
                <span>إرسال رابط الاستفسار تلقائياً عبر واتساب المدرسة المربوط</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  <PaperAirplaneIcon className="w-4 h-4" />
                  <span>{submitting ? 'جاري الإرسال...' : 'إنشاء وإرسال الاستفسار'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
