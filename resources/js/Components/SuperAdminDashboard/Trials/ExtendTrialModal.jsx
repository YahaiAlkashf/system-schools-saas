import { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const EXTEND_PRESETS = [1, 2, 3, 7, 14];

export default function ExtendTrialModal({ school, saving, error, onExtend, onClose }) {
  const [extendDays, setExtendDays] = useState(3);
  const [customDate, setCustomDate] = useState('');

  useEffect(() => {
    if (school) {
      setExtendDays(3);
      setCustomDate('');
    }
  }, [school]);

  if (!school) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onExtend(school.id, {
      extend_days: customDate ? null : extendDays,
      trial_ends_at: customDate || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-sm p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">تمديد فترة التجربة</h3>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{school.name}</p>
          </div>
          <button type="button" onClick={onClose} className="text-[#7A869A] cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div className="p-2.5 rounded-md bg-[#FEF2F2] text-[#B91C1C] text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <div className="text-[11px] font-semibold mb-1.5">إضافة أيام سريعة:</div>
            <div className="flex flex-wrap gap-1.5">
              {EXTEND_PRESETS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setExtendDays(d);
                    setCustomDate('');
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    !customDate && extendDays === d
                      ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                      : 'bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036]'
                  }`}
                >
                  +{d} {d === 1 ? 'يوم' : d === 2 ? 'يومان' : 'أيام'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1">أو حدد تاريخ انتهاء مخصص:</label>
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-mono"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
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
              className="px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'جاري التمديد...' : 'تأكيد التمديد'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
