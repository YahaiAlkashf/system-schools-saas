import { useState } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { LockClosedIcon, SwatchIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../../Context/ThemeContext';

const PRESET_COLORS = [
  { hex: '#1B5E4B', label: 'بنين (الأخضر الوزاري)' },
  { hex: '#7C3AED', label: 'خزامى (Lavender)' },
  { hex: '#9D174D', label: 'بنات (الوردي الرسمي)' },
  { hex: '#1E3A5F', label: 'كحلي تنفيذي' },
  { hex: '#B45309', label: 'ذهبي تراثي' },
];

export default function SchoolIdentityCard({
  school,
  educationTracks = [],
  schoolSectors = [],
  isComplex = false,
}) {
  const { setBrandColor: applyGlobalBrand } = useTheme();
  const [brandColor, setBrandColor] = useState(school?.brand_color || '#1B5E4B');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const trackLabel = educationTracks.find((t) => t.value === school?.education_track)?.label || school?.education_track || 'حكومي';
  const sectorLabel = schoolSectors.find((s) => s.value === school?.sector)?.label || school?.sector || 'بنين';

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const { data } = await axios.put('/principal/settings/identity', {
        brand_color: brandColor,
      });
      applyGlobalBrand(brandColor);
      setMessage({ type: 'success', text: data.message || 'تم حفظ لون الهوية وتطبيقه على كامل المدرسة بنجاح.' });
      router.reload({ only: ['auth'] });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'تعذّر حفظ لون الهوية.' });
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
              بيانات المدرسة ولون الهوية المعتمد (بنين • بنات • خزامى)
            </h2>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              تعديل لون الهوية يُحفظ ويُطبّق تلقائياً على جميع بوابات منسوبي المدرسة مع الحفاظ على الوضع النهاري والليلي.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg px-2.5 py-1.5">
          <img src="/images/brand/midrak-logo.jpg" alt="مدراك" className="h-9 w-auto rounded object-contain bg-white p-0.5" />
          <span className="text-[#CBD5E1]">|</span>
          <img src="/images/brand/moe-logo.jpeg" alt="وزارة التعليم" className="h-9 w-auto rounded object-contain bg-white p-0.5" />
        </div>
      </div>

      <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
        <LockClosedIcon className="w-4 h-4 shrink-0" />
        <span>
          <strong>بيانات المدرسة الأساسية محمية للقراءة فقط:</strong> لتعديل اسم المدرسة أو الرقم الوزاري أو المدينة أو القطاع يرجى التواصل مع إدارة منصة مِدراك.
        </span>
      </div>

      {message && (
        <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${message.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 opacity-80">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">اسم المدرسة الأساسي (للقراءة فقط)</label>
            <input
              type="text"
              disabled
              readOnly
              value={school?.name || ''}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F3F5F7] dark:bg-[#14171A] text-xs px-3 py-2 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">المدينة / المنطقة</label>
            <input
              type="text"
              disabled
              readOnly
              value={school?.city || '—'}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F3F5F7] dark:bg-[#14171A] text-xs px-3 py-2 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 opacity-80">
          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">نوع التعليم</label>
            <input
              type="text"
              disabled
              readOnly
              value={trackLabel}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F3F5F7] dark:bg-[#14171A] text-xs px-3 py-2 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">القطاع المدرسي</label>
            <input
              type="text"
              disabled
              readOnly
              value={sectorLabel + (isComplex ? ' (مجمع مدارس)' : '')}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F3F5F7] dark:bg-[#14171A] text-xs px-3 py-2 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الرقم الوزاري للمدرسة</label>
            <input
              type="text"
              disabled
              readOnly
              value={school?.ministry_code || '—'}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F3F5F7] dark:bg-[#14171A] text-xs px-3 py-2 font-mono cursor-not-allowed"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          <label className="block text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] mb-2">
            لون الهوية المعتمد للمدرسة (يُحفظ ويُطبّق تلقائياً لباقي المدرسة)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => {
                  setBrandColor(c.hex);
                  applyGlobalBrand(c.hex);
                }}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                  brandColor.toLowerCase() === c.hex.toLowerCase()
                    ? 'border-[#1A202C] dark:border-white ring-2 ring-offset-1 ring-[#1B5E4B]'
                    : 'border-[#D4DAE2] dark:border-[#323840]'
                }`}
              >
                <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: c.hex }} />
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? 'جاري الحفظ والتعميم...' : 'حفظ وتعميم لون الهوية على المدرسة'}
          </button>
        </div>
      </form>
    </div>
  );
}
