import { useState } from 'react';
import axios from 'axios';
import { Link } from '@inertiajs/react';

export default function QuickActions({ onSchoolCreated }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('يرجى إدخال اسم المدرسة');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await axios.post('/super-admin/schools', {
        name: name.trim(),
        is_active: isActive,
      });

      setName('');
      setIsActive(true);
      setIsOpen(false);
      if (onSchoolCreated) {
        onSchoolCreated();
      }
    } catch (err) {
      console.error('Error creating school:', err);
      const serverMessage = err.response?.data?.errors?.name?.[0] || err.response?.data?.message || 'حدث خطأ أثناء حفظ المدرسة.';
      setError(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">bolt</span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">الإجراءات السريعة</h3>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">إدارة مباشرة لمنظومة المدارس عبر اتصال فوري</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => { setIsOpen(true); setError(null); }}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] dark:hover:bg-[#24735B] text-white rounded-md text-xs font-semibold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">add</span>
            <span>إضافة مدرسة جديدة</span>
          </button>
          <Link
            href="/super-admin/schools"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#F7F8FA] dark:bg-[#22272C] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] border border-[#E2E6EC] dark:border-[#2B3036] text-[#1A202C] dark:text-[#ECEFF4] rounded-md text-xs font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[17px]">domain_verification</span>
            <span>إدارة المدارس</span>
          </Link>
        </div>
      </div>

      {/* Modal for adding school via Axios */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-md overflow-hidden shadow-xl">
            <div className="p-4 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[19px]">add_business</span>
                </div>
                <h3 className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">إضافة مدرسة جديدة</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[#7A869A] hover:text-[#1A202C] dark:hover:text-white text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {error && (
                <div className="p-3 bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5] text-xs rounded-md font-semibold">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1.5">
                  اسم المدرسة <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: مدرسة سعد السهلي الأهلية"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3.5 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] placeholder-[#8A94A6] focus:outline-none focus:border-[#1B5E4B] transition-colors"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="is_active_check"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#1B5E4B] rounded border-[#CBD5E1] dark:border-[#2B3036] dark:bg-[#14171A] focus:ring-[#1B5E4B] cursor-pointer"
                />
                <label htmlFor="is_active_check" className="text-xs text-[#4A5568] dark:text-[#CBD5E1] font-medium cursor-pointer">
                  تفعيل المدرسة فور الإنشاء وإتاحة إضافة الكادر
                </label>
              </div>

              <div className="pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                  className="px-3.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F7F8FA] dark:hover:bg-[#252A30] transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-md text-xs font-semibold bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] text-white transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {loading && <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>}
                  <span>{loading ? 'جارٍ الحفظ...' : 'حفظ المدرسة'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
