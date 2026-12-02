import { useState } from 'react';
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/outline';

const DAY_PRESETS = [
  { days: 1, label: 'يوم واحد' },
  { days: 2, label: 'يومان' },
  { days: 3, label: '3 أيام' },
  { days: 7, label: '7 أيام' },
  { days: 14, label: '14 يوماً' },
];

function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function CreateTrialModal({ open, saving, error, onCreate, onClose }) {
  const [schoolName, setSchoolName] = useState('');
  const [stage, setStage] = useState('مجمع كامل');
  const [city, setCity] = useState('الرياض');

  const [principalName, setPrincipalName] = useState('');
  const [principalEmail, setPrincipalEmail] = useState('');
  const [principalPassword, setPrincipalPassword] = useState('');
  const [principalPhone, setPrincipalPhone] = useState('');

  const [selectedDays, setSelectedDays] = useState(2);
  const [trialEndsAt, setTrialEndsAt] = useState(addDaysIso(2));
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const handlePresetClick = (days) => {
    setSelectedDays(days);
    setTrialEndsAt(addDaysIso(days));
  };

  const handleDateChange = (val) => {
    setSelectedDays(null);
    setTrialEndsAt(val);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({
      school_name: schoolName.trim(),
      stage: stage.trim(),
      city: city.trim(),
      principal_name: principalName.trim(),
      principal_email: principalEmail.trim(),
      principal_password: principalPassword,
      principal_phone: principalPhone.trim() || null,
      trial_days: selectedDays,
      trial_ends_at: trialEndsAt || null,
      subscription_notes: notes.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-xl p-5 space-y-4 shadow-xl my-6">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
              <SparklesIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                إنشاء حساب مدرسة تجريبية (مع بيانات تجريبية تلقائية)
              </h3>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                سيتم ملء المدرسة تلقائياً بالوكلاء والمرشدين والإداريين والمعلمين والطلاب والجدول المدرسي وحملة إحسان عدا المدير.
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-[#7A869A] cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold">
              {error}
            </div>
          )}

          {/* 1. School Info */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
              1. بيانات المدرسة التجريبية
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold mb-1">اسم المدرسة *</label>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="مثال: مدرسة التجربة النموذجية"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold mb-1">المرحلة الدراسية</label>
                <input
                  type="text"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">المدينة</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
            </div>
          </div>

          {/* 2. Principal Info */}
          <div className="space-y-2.5 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
              2. حساب مدير المدرسة (الوحيد الذي تدخله يدوياً)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">اسم المدير *</label>
                <input
                  type="text"
                  required
                  value={principalName}
                  onChange={(e) => setPrincipalName(e.target.value)}
                  placeholder="مثال: أ. محمد السهلي"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">رقم الجوال</label>
                <input
                  type="text"
                  value={principalPhone}
                  onChange={(e) => setPrincipalPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">البريد الإلكتروني للدخول *</label>
                <input
                  type="email"
                  required
                  value={principalEmail}
                  onChange={(e) => setPrincipalEmail(e.target.value)}
                  placeholder="principal@school.com"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">كلمة المرور *</label>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={principalPassword}
                  onChange={(e) => setPrincipalPassword(e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
            </div>
          </div>

          {/* 3. Trial Expiration */}
          <div className="space-y-2.5 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
              3. مدة انتهاء التجربة (اختر بالأيام أو حدد تاريخاً مخصصاً)
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {DAY_PRESETS.map((p) => (
                <button
                  key={p.days}
                  type="button"
                  onClick={() => handlePresetClick(p.days)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    selectedDays === p.days
                      ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                      : 'bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#EEF5F2]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">تاريخ انتهاء التجربة *</label>
                <input
                  type="date"
                  required
                  value={trialEndsAt}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">ملاحظة (اختياري)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: تجربة لمدير مدارس النخبة"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'جاري الإنشاء وتعبئة البيانات...' : 'إنشاء المدرسة التجريبية'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
