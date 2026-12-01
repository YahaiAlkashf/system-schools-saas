import { useState, useEffect } from 'react';
import axios from 'axios';

export default function EditStudentModal({ student, isOpen, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [classroom, setClassroom] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (student && isOpen) {
      setName(student.name || '');
      setAcademicYear(student.academic_year || '');
      setClassroom(student.classroom || '');
      setParentPhone(student.parent_phone || '');
      setError(null);
    }
  }, [student, isOpen]);

  if (!isOpen || !student) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      await axios.put(`/super-admin/students/${student.id}`, {
        name: name.trim(),
        academic_year: academicYear.trim(),
        classroom: classroom.trim(),
        parent_phone: parentPhone.trim(),
      });

      onSuccess('تم تحديث بيانات الطالب بنجاح.');
      onClose();
    } catch (err) {
      console.error('Error updating student:', err);
      const errors = err.response?.data?.errors;
      const firstError = errors ? Object.values(errors)[0]?.[0] : null;
      setError(firstError || err.response?.data?.message || 'حدث خطأ أثناء تحديث بيانات الطالب.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-[#2B3036] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-fadeIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2C4B40] text-blue-500 dark:text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">edit</span>
            </div>
            <span className="font-bold text-base text-slate-900 dark:text-white">تعديل بيانات الطالب</span>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-lg">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">اسم الطالب <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5E4B]/60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">العام الدراسي <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5E4B]/60"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">الفصل الدراسي <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                value={classroom}
                onChange={(e) => setClassroom(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5E4B]/60"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">رقم جوال ولي الأمر <span className="text-red-500">*</span></label>
            <input
              type="tel"
              dir="ltr"
              required
              value={parentPhone}
              onChange={(e) => setParentPhone(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 text-left focus:outline-none focus:border-[#1B5E4B]/60"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-[#2B3036] mt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] dark:hover:bg-[#24735B] text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
              ) : (
                <span className="material-symbols-outlined text-[16px]">check</span>
              )}
              <span>{loading ? 'جارٍ التحديث...' : 'حفظ التعديلات'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
