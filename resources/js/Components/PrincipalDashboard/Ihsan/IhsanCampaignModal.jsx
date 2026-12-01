import { XMarkIcon } from '@heroicons/react/24/outline';

export default function IhsanCampaignModal({
  open,
  editingCampaign,
  campaignForm,
  setCampaignForm,
  savingCampaign,
  onSubmit,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            {editingCampaign ? 'تعديل بيانات الحملة' : 'إنشاء حملة تكافل جديدة'}
          </h2>
          <button type="button" onClick={onClose} className="text-[#7A869A] cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              اسم الحملة *
            </label>
            <input
              type="text"
              required
              value={campaignForm.title}
              onChange={(e) => setCampaignForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="مثال: حملة كسوة الشتاء / حملة رمضان"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              وصف مختصر
            </label>
            <textarea
              rows={2}
              value={campaignForm.description}
              onChange={(e) => setCampaignForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                المبلغ المستهدف (ريال) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={campaignForm.target_amount}
                onChange={(e) => setCampaignForm((p) => ({ ...p, target_amount: e.target.value }))}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                الحالة
              </label>
              <select
                value={campaignForm.status}
                onChange={(e) => setCampaignForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs"
              >
                <option value="active">نشطة</option>
                <option value="paused">متوقفة مؤقتاً</option>
                <option value="completed">مكتملة</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={savingCampaign}
              className="px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {savingCampaign ? 'جاري الحفظ...' : 'حفظ الحملة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
