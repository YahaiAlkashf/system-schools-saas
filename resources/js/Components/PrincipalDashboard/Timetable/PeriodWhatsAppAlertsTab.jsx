import { useState } from 'react';
import axios from 'axios';
import { BellAlertIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';

export default function PeriodWhatsAppAlertsTab({ bellSchedule = {}, onSaved }) {
  const [enabled, setEnabled] = useState(Boolean(bellSchedule?.whatsapp_period_alerts_enabled));
  const [minutesBefore, setMinutesBefore] = useState(String(bellSchedule?.whatsapp_alert_minutes_before ?? 5));
  const [testPhone, setTestPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    const mins = parseInt(minutesBefore, 10);
    if (Number.isNaN(mins) || mins < 1 || mins > 60) {
      setFeedback({ type: 'error', text: 'يرجى كتابة رقم صحيح بين 1 و 60 دقيقة.' });
      return;
    }

    try {
      setSaving(true);
      setFeedback(null);
      const { data } = await axios.post('/principal/timetable/period-alerts', {
        whatsapp_period_alerts_enabled: enabled,
        whatsapp_alert_minutes_before: mins,
      });
      setFeedback({ type: 'success', text: data.message });
      onSaved?.(data.bell_schedule);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'تعذر حفظ إعدادات التنبيهات.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    try {
      setTesting(true);
      setFeedback(null);
      const { data } = await axios.post('/principal/timetable/period-alerts/test', {
        phone: testPhone.trim() || undefined,
        minutes_before: parseInt(minutesBefore, 10) || 5,
      });
      setFeedback({ type: 'success', text: data.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'تعذر إرسال التنبيه التجريبي.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-6 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
          <BellAlertIcon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            تنبيهات الحصص التلقائية عبر واتساب قبل بداية الحصة
          </h3>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            إرسال رسالة تذكير تلقائية عبر واتساب لكل معلم قبل موعد حصته وفق توقيت جدول الجرس المعتمد.
          </p>
        </div>
      </div>

      {feedback && (
        <div className={`p-3 rounded-lg text-xs font-semibold border ${feedback.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* Toggle Switch */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A]">
          <div>
            <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              تشغيل / إيقاف تنبيهات الحصص عبر واتساب
            </div>
            <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              {enabled ? 'مفعّل حالياً — يتم إرسال تنبيه تلقائي قبل كل حصة.' : 'متوقف حالياً — لن يتم إرسال تنبيهات تلقائية.'}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled((v) => !v)}
            className={`relative inline-flex h-7 w-13 items-center rounded-full transition-colors cursor-pointer px-1 ${
              enabled ? 'bg-[#1B5E4B]' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                enabled ? '-translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Free numeric minutes input (NOT a select) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              وقت التنبيه قبل بداية الحصة (بالدقائق) *
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={60}
                required
                value={minutesBefore}
                onChange={(e) => setMinutesBefore(e.target.value)}
                placeholder="مثال: 5 أو 3"
                className="w-36 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] px-3 py-2 text-sm font-mono font-bold text-center"
              />
              <span className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">دقيقة قبل بداية كل حصة</span>
            </div>
            <p className="text-[11px] text-[#5A6577]">
              اكتب أي رقم تريده بحرية (مثلاً: 3 دقائق أو 5 دقائق أو 10 دقائق).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#EEF5F2] dark:bg-[#1F332C]/40 border border-[#D1E7DD] dark:border-[#2B4A3E] text-xs space-y-1">
            <div className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">معاينة رسالة الواتساب للمعلم:</div>
            <p className="text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
              «تنبيه حصة دراسية: أ. [اسم المعلم]، تبدأ حصتكم بعد <strong>{minutesBefore || 5}</strong> دقائق — الحصة [رقم الحصة] | الفصل [اسم الفصل] | المادة [المادة].»
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center gap-2">
            <input
              type="tel"
              dir="ltr"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              placeholder="05XXXXXXXX (رقم للتجربة)"
              className="w-48 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs text-left font-mono"
            />
            <button
              type="button"
              disabled={testing}
              onClick={handleTest}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <PaperAirplaneIcon className="w-4 h-4" />
              <span>{testing ? 'جارٍ الإرسال...' : 'إرسال تجربة واتساب'}</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {saving ? 'جارٍ الحفظ...' : 'حفظ إعدادات التنبيهات'}
          </button>
        </div>
      </form>
    </div>
  );
}
