import { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

export default function EditSubscriptionModal({
  school,
  defaultPrice,
  saving,
  error,
  onSave,
  onClose,
}) {
  const [price, setPrice] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!school) return;
    setPrice(school.subscription_price !== null ? String(school.subscription_price) : String(defaultPrice ?? 1500));
    setStartsAt(school.subscription_starts_at || new Date().toISOString().slice(0, 10));
    setEndsAt(school.subscription_ends_at || '');
    setIsActive(Boolean(school.is_active));
    setNotes(school.subscription_notes || '');
  }, [school, defaultPrice]);

  if (!school) return null;

  const setOneYearFromStart = () => {
    const base = startsAt ? new Date(startsAt) : new Date();
    const next = new Date(base);
    next.setFullYear(next.getFullYear() + 1);
    setStartsAt(base.toISOString().slice(0, 10));
    setEndsAt(next.toISOString().slice(0, 10));
    setIsActive(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(school.id, {
      subscription_price: price !== '' ? Number(price) : null,
      subscription_starts_at: startsAt || null,
      subscription_ends_at: endsAt || null,
      is_active: isActive,
      subscription_notes: notes.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-md p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              تعديل اشتراك المدرسة
            </h3>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              {school.name} ({school.code})
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#7A869A] cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div className="p-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
              سعر الاشتراك السنوي (ر.س)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                تاريخ بداية الاشتراك
              </label>
              <input
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                تاريخ نهاية الاشتراك
              </label>
              <input
                type="date"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={setOneYearFromStart}
            className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
          >
            + تعيين مدة سنة كاملة تلقائياً من تاريخ البداية
          </button>

          <div className="flex items-center gap-2 pt-1">
            <input
              id="sub_is_active"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded text-[#1B5E4B] border-[#CBD5E1] focus:ring-[#1B5E4B] cursor-pointer"
            />
            <label htmlFor="sub_is_active" className="text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] cursor-pointer">
              الاشتراك مفعّل (السماح لمنسوبي المدرسة بتسجيل الدخول)
            </label>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
              ملاحظات (اختياري)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: رقم الحوالة البنكية أو تفاصيل التجديد"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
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
              {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
