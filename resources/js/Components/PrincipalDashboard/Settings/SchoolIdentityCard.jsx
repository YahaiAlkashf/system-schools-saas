import { useState } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { SwatchIcon } from '@heroicons/react/24/outline';

const PRESET_COLORS = [
  { hex: '#1B5E4B', label: 'الأخضر الوزاري الرسمي' },
  { hex: '#1E3A5F', label: 'الكحلي التنفيذي' },
  { hex: '#7C3AED', label: 'البنفسجي الملكي (بنات)' },
  { hex: '#B45309', label: 'الذهبي التراثي' },
  { hex: '#0369A1', label: 'الأزرق التعليمي' },
];

export default function SchoolIdentityCard({
  school,
  educationTracks = [],
  schoolSectors = [],
  isComplex = false,
  onToggleComplex,
}) {
  const [schoolName, setSchoolName] = useState(school?.name || '');
  const [city, setCity] = useState(school?.city || '');
  const [educationTrack, setEducationTrack] = useState(school?.education_track || 'public');
  const [sector, setSector] = useState(school?.sector || 'boys');
  const [brandColor, setBrandColor] = useState(school?.brand_color || '#1B5E4B');
  const [ministryCode, setMinistryCode] = useState(school?.ministry_code || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const { data } = await axios.put('/principal/settings/identity', {
        name: schoolName.trim(),
        city: city.trim() || null,
        is_complex: Boolean(isComplex),
        education_track: educationTrack,
        sector,
        brand_color: brandColor,
        ministry_code: ministryCode.trim() || null,
      });
      setMessage({ type: 'success', text: data.message || 'تم حفظ بيانات وهوية المدرسة بنجاح.' });
      router.reload({ only: ['auth'] });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'تعذّر حفظ البيانات.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <SwatchIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          <div>
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              هوية المدرسة والشعارات الرسمية وقوالب الألوان
            </h2>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              تخصيص نوع المدرسة (حكومي / أهلي / عالمي) والقطاع والرقم الوزاري وقالب الهوية المعتمد.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg px-2.5 py-1.5">
          <img src="/images/brand/midrak-logo.jpg" alt="مدراك" className="h-9 w-auto rounded object-contain bg-white p-0.5" />
          <span className="text-[#CBD5E1]">|</span>
          <img src="/images/brand/moe-logo.jpeg" alt="وزارة التعليم" className="h-9 w-auto rounded object-contain bg-white p-0.5" />
        </div>
      </div>

      {message && (
        <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${message.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">اسم المدرسة الأساسي *</label>
            <input
              type="text"
              required
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">المدينة / المنطقة</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="مثال: الرياض"
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(isComplex)}
            onChange={(e) => onToggleComplex?.(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B] cursor-pointer"
          />
          <div>
            <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              مجمع مدارس (تفعيل إضافة أكثر من اسم مدرسة وختم ورقم وزاري)
            </span>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              عند التفعيل يمكنك إضافة المدارس الفرعية ورفع الختم الرسمي لكل مدرسة من القسم بالأسفل.
            </p>
          </div>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">نوع التعليم *</label>
            <select
              value={educationTrack}
              onChange={(e) => setEducationTrack(e.target.value)}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            >
              {educationTracks.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">القطاع المدرسي *</label>
            <select
              value={sector}
              onChange={(e) => {
                setSector(e.target.value);
                const found = schoolSectors.find((s) => s.value === e.target.value);
                if (found?.default_color) setBrandColor(found.default_color);
              }}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            >
              {schoolSectors.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الرقم الوزاري للمدرسة</label>
            <input
              type="text"
              value={ministryCode}
              onChange={(e) => setMinistryCode(e.target.value)}
              placeholder="مثال: 441205"
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-2">لون الهوية المعتمد للمدرسة</label>
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setBrandColor(c.hex)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                  brandColor.toLowerCase() === c.hex.toLowerCase()
                    ? 'border-[#1A202C] dark:border-white ring-2 ring-offset-1 ring-[#1B5E4B]'
                    : 'border-[#D4DAE2] dark:border-[#323840]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: c.hex }} />
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-60"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ هوية المدرسة'}
          </button>
        </div>
      </form>
    </div>
  );
}
