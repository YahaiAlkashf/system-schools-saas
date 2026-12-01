import { XMarkIcon } from '@heroicons/react/24/outline';

export default function AddCalendarEventModal({
  open,
  eventForm,
  setEventForm,
  savingEvent,
  onSubmit,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            إضافة فعالية خاصة بالمدرسة
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[#7A869A] hover:text-[#1A202C] cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              عنوان الفعالية *
            </label>
            <input
              type="text"
              required
              value={eventForm.title}
              onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="مثال: اجتماع مجلس الآباء / أسبوع الموهبة"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                تاريخ البداية *
              </label>
              <input
                type="date"
                required
                value={eventForm.start_date}
                onChange={(e) => setEventForm((p) => ({ ...p, start_date: e.target.value }))}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                تاريخ النهاية (اختياري)
              </label>
              <input
                type="date"
                value={eventForm.end_date}
                onChange={(e) => setEventForm((p) => ({ ...p, end_date: e.target.value }))}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              ملاحظات (اختياري)
            </label>
            <textarea
              rows={2}
              value={eventForm.notes}
              onChange={(e) => setEventForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="تفاصيل مختصرة عن الفعالية..."
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={savingEvent}
              className="px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {savingEvent ? 'جاري الحفظ...' : 'حفظ الفعالية'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
