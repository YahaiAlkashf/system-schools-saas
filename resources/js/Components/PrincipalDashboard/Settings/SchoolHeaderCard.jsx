import { useState } from 'react';
import axios from 'axios';

export default function SchoolHeaderCard({ school }) {
  const [name, setName] = useState(school?.education_department_name || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await axios.put('/principal/settings/header', { education_department_name: name });
      setMessage({ type: 'success', text: res.data.message });
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setMessage({ type: 'error', text: firstErr || err.response?.data?.message || 'تعذر حفظ الاسم.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-3"
    >
      <div>
        <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">ترويسة المستندات الرسمية</h3>
        <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1">
          اسم إدارة التعليم يُحفظ هنا مرة واحدة ويظهر في ترويسة كل مستند، ويمكن تعديله لمستند بعينه من داخل النموذج.
        </p>
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
          اسم إدارة التعليم
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={school?.city ? `إدارة التعليم بمنطقة ${school.city}` : 'إدارة التعليم بالمنطقة'}
          className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
        />
      </div>

      {message && (
        <div
          className={`p-2.5 rounded-md text-xs font-semibold ${
            message.type === 'success' ? 'bg-[#EEF5F2] text-[#1B5E4B]' : 'bg-[#FEF2F2] text-[#B91C1C]'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'جاري الحفظ...' : 'حفظ الاسم'}
        </button>
      </div>
    </form>
  );
}
