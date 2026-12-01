import { useState } from 'react';
import axios from 'axios';

export default function DeleteSchoolModal({ school, isOpen, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !school) return null;

  const handleDelete = async () => {
    try {
      setLoading(true);
      setError(null);
      await axios.delete(`/super-admin/schools/${school.id}`);
      onSuccess(`تم حذف ${school.name} بنجاح.`);
      onClose();
    } catch (err) {
      console.error('Error deleting school:', err);
      setError(err.response?.data?.message || 'حدث خطأ أثناء محاولة حذف المدرسة.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-[#2B3036] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-fadeIn">
        <div className="p-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mb-4">
            <span className="material-symbols-outlined text-[28px]">warning</span>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">تأكيد حذف المدرسة</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
            هل أنت متأكد من رغبتك في حذف <strong className="text-slate-900 dark:text-white">{school.name}</strong>؟
            سيؤدي هذا الإجراء إلى حذف جميع بيانات المدرسة والكادر المرتبط بها نهائياً.
          </p>

          {error && (
            <div className="w-full p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-lg mb-4 text-right">
              {error}
            </div>
          )}

          <div className="flex items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-600/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading && <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>}
              <span>{loading ? 'جارٍ الحذف...' : 'نعم، احذف المدرسة'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
