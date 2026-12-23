import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState } from 'react';
import axios from 'axios';
import {
  ClockIcon,
  PrinterIcon,
  SparklesIcon,
  SunIcon,
} from '@heroicons/react/24/outline';

export default function BellAndGeneratorTab({
  bellSchedule,
  seasonPresets = {},
  stagePlans = [],
  classroomsCount = 0,
  onDataUpdated,
  onNotify,
}) {
  const [form, setForm] = useState({
    season: bellSchedule?.season || 'summer',
    assembly_time: bellSchedule?.assembly_time || '06:45',
    first_period_time: bellSchedule?.first_period_time || '07:00',
    period_minutes: bellSchedule?.period_minutes || 45,
    break_after_period: bellSchedule?.break_after_period || 3,
    break_minutes: bellSchedule?.break_minutes ?? 25,
    periods_per_day: bellSchedule?.periods_per_day || 7,
  });
  const [savingBell, setSavingBell] = useState(false);

  const [stagePlan, setStagePlan] = useState(stagePlans[2]?.value || 'middle');
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [generating, setGenerating] = useState(false);

  const applySeasonPreset = (seasonKey) => {
    const preset = seasonPresets[seasonKey];
    if (!preset) return;
    setForm({
      season: seasonKey,
      assembly_time: preset.assembly_time,
      first_period_time: preset.first_period_time,
      period_minutes: preset.period_minutes,
      break_after_period: preset.break_after_period,
      break_minutes: preset.break_minutes,
      periods_per_day: preset.periods_per_day,
    });
  };

  const handleSaveBell = async (e) => {
    e.preventDefault();
    setSavingBell(true);
    try {
      const res = await axios.post('/principal/timetable/bell-schedule', {
        ...form,
        period_minutes: Number(form.period_minutes),
        break_after_period: Number(form.break_after_period),
        break_minutes: Number(form.break_minutes),
        periods_per_day: Number(form.periods_per_day),
      });
      onDataUpdated(res.data.data);
      onNotify?.('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      onNotify?.('error', firstErr || err.response?.data?.message || 'تعذر حفظ أوقات الدوام.');
    } finally {
      setSavingBell(false);
    }
  };

  const handleAutoGenerate = async (e) => {
    e.preventDefault();
    if (
      replaceExisting &&
      !await confirmDialog('هل أنت متأكد من مسح الجدول الحالي وتوليد جدول جديد بالكامل؟')
    ) {
      return;
    }
    setGenerating(true);
    try {
      const res = await axios.post('/principal/timetable/auto-generate', {
        stage_plan: stagePlan,
        replace_existing: replaceExisting,
      });
      onDataUpdated(res.data.data);
      onNotify?.('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      onNotify?.('error', firstErr || err.response?.data?.message || 'تعذر توليد الجدول التلقائي.');
    } finally {
      setGenerating(false);
    }
  };

  const periods = bellSchedule?.periods || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Bell Schedule (Summer / Winter) */}
      <form
        onSubmit={handleSaveBell}
        className="lg:col-span-6 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SunIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              ضبط أوقات الدوام (الصيفي / الشتوي)
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {['summer', 'winter'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => applySeasonPreset(s)}
                className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                  form.season === s
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1]'
                }`}
              >
                {s === 'summer' ? 'الدوام الصيفي' : 'الدوام الشتوي'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">الاصطفاف الصباحي</label>
            <input
              type="time"
              required
              value={form.assembly_time}
              onChange={(e) => setForm({ ...form, assembly_time: e.target.value })}
              className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">بداية الحصة الأولى</label>
            <input
              type="time"
              required
              value={form.first_period_time}
              onChange={(e) => setForm({ ...form, first_period_time: e.target.value })}
              className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">مدة الحصة (دقيقة)</label>
            <input
              type="number"
              min={25}
              max={90}
              required
              value={form.period_minutes}
              onChange={(e) => setForm({ ...form, period_minutes: e.target.value })}
              className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">عدد الحصص اليومية</label>
            <input
              type="number"
              min={4}
              max={8}
              required
              value={form.periods_per_day}
              onChange={(e) => setForm({ ...form, periods_per_day: e.target.value })}
              className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">الفسحة بعد الحصة رقم</label>
            <input
              type="number"
              min={1}
              max={6}
              required
              value={form.break_after_period}
              onChange={(e) => setForm({ ...form, break_after_period: e.target.value })}
              className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">مدة الفسحة (دقيقة)</label>
            <input
              type="number"
              min={0}
              max={60}
              required
              value={form.break_minutes}
              onChange={(e) => setForm({ ...form, break_minutes: e.target.value })}
              className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingBell}
          className="w-full py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white font-bold cursor-pointer disabled:opacity-50"
        >
          {savingBell ? 'جاري الحفظ...' : 'حفظ أوقات الدوام الرسمي'}
        </button>

        {/* Preview Table */}
        <div className="pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036] space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              جدول التوقيت المعتمد ({bellSchedule?.season_label || 'الدوام الصيفي'})
            </span>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] cursor-pointer"
            >
              <PrinterIcon className="w-3.5 h-3.5" />
              <span>طباعة</span>
            </button>
          </div>
          <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] overflow-hidden">
            <div className="px-3 py-1.5 bg-[#F7F8FA] dark:bg-[#14171A] flex justify-between text-[11px]">
              <span className="font-semibold">الاصطفاف الصباحي</span>
              <span className="font-mono font-bold">{bellSchedule?.assembly_time}</span>
            </div>
            {periods.map((p) => (
              <div key={p.period}>
                <div className="px-3 py-1.5 flex justify-between text-[11px]">
                  <span className="font-semibold">الحصة {p.period}</span>
                  <span className="font-mono">{p.start} ⟵ {p.end}</span>
                </div>
                {p.break_after && (
                  <div className="px-3 py-1.5 bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex justify-between text-[11px] font-bold">
                    <span>الفسحة المدرسية</span>
                    <span className="font-mono">{p.break_after.start} ⟵ {p.break_after.end}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Auto Timetable Generator */}
      <form
        onSubmit={handleAutoGenerate}
        className="lg:col-span-6 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 text-xs"
      >
        <div className="flex items-center gap-2">
          <SparklesIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            مولّد الجدول المدرسي التلقائي (بدون تعارض)
          </h2>
        </div>

        <p className="text-[11.5px] text-[#5A6577] dark:text-[#9AA3AF] leading-6">
          يقوم المحرك بتوزيع المواد الأسبوعية المعتمدة من وزارة التعليم تلقائياً على جميع فصول المدرسة (
          <strong className="font-mono">{classroomsCount}</strong> فصل) وإسنادها للمعلمين حسب التخصص والنصاب مع منع أي تعارض.
        </p>

        <div>
          <label className="block font-semibold mb-1.5">اختر خطة المرحلة الدراسية المعتمدة</label>
          <select
            value={stagePlan}
            onChange={(e) => setStagePlan(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
          >
            {stagePlans.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label} ({p.subjects_count} مواد • {p.periods_per_day} حصص يومياً)
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] cursor-pointer">
          <input
            type="checkbox"
            checked={replaceExisting}
            onChange={(e) => setReplaceExisting(e.target.checked)}
            className="mt-0.5 rounded text-[#1B5E4B]"
          />
          <div>
            <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">استبدال الجدول الحالي بالكامل</div>
            <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              إذا تُرك غير محدد، سيقوم المحرك بملء الحصص الفارغة فقط مع الإبقاء على الحصص المدخلة يدوياً.
            </div>
          </div>
        </label>

        <button
          type="submit"
          disabled={generating || classroomsCount === 0}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white font-bold cursor-pointer disabled:opacity-50"
        >
          <ClockIcon className="w-4 h-4" />
          <span>{generating ? 'جاري التوليد والتوزيع بدون تعارض...' : 'توليد الجدول المدرسي تلقائياً'}</span>
        </button>

        {classroomsCount === 0 && (
          <div className="rounded-md bg-[#FEF3C7] dark:bg-[#3B2F13] p-2.5 text-[11px] text-[#92400E] dark:text-[#FCD34D]">
            لا توجد فصول دراسية بعد — أضف فصولاً أو اضغط «استيراد الفصول من الطلاب» بالأعلى أولاً.
          </div>
        )}
      </form>
    </div>
  );
}
