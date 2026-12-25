import { useState } from 'react';
import axios from 'axios';
import ComplexBranchesInput from '../../Common/ComplexBranchesInput';

export default function AddSchoolModal({ isOpen, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [ministryCode, setMinistryCode] = useState('');
  const [isComplex, setIsComplex] = useState(false);
  const [branches, setBranches] = useState([]);
  const [stage, setStage] = useState('مجمع كامل');
  const [city, setCity] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('يرجى إدخال اسم المدرسة الكامل');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await axios.post('/super-admin/schools', {
        name: name.trim(),
        ministry_code: ministryCode.trim() || null,
        is_complex: isComplex,
        branches: isComplex ? branches.filter((b) => String(b.name || '').trim() !== '') : [],
        education_type: 'government',
        stage,
        city: city.trim() || 'الرياض',
        admin_email: adminEmail.trim() || null,
        is_active: isActive,
      });

      setName('');
      setMinistryCode('');
      setIsComplex(false);
      setBranches([]);
      setStage('مجمع كامل');
      setCity('');
      setAdminEmail('');
      setIsActive(true);
      onSuccess('تم إنشاء المدرسة بنجاح وإضافتها للسجل.');
      onClose();
    } catch (err) {
      console.error('Error adding school:', err);
      const msg = err.response?.data?.errors?.name?.[0]
        || err.response?.data?.errors?.admin_email?.[0]
        || err.response?.data?.message
        || 'حدث خطأ أثناء حفظ بيانات المدرسة.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-[#2B3036] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-fadeIn">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2C4B40] text-blue-500 dark:text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">add_business</span>
            </div>
            <span className="font-bold text-base text-slate-900 dark:text-white">إضافة مدرسة جديدة</span>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                اسم المدرسة الأساسي <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="مثال: مدارس الرياض النموذجية"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1B5E4B]/60 focus:ring-1 focus:ring-[#1B5E4B]/40"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">الرقم الوزاري</label>
              <input
                type="text"
                dir="ltr"
                placeholder="مثال: 441205"
                value={ministryCode}
                onChange={(e) => setMinistryCode(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm font-mono text-right text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5E4B]/60"
              />
            </div>
          </div>

          <ComplexBranchesInput
            idPrefix="add_school"
            isComplex={isComplex}
            onToggleComplex={setIsComplex}
            branches={branches}
            onChangeBranches={setBranches}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">المرحلة التعليمية</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5E4B]/60"
              >
                <option value="مجمع كامل">مجمع كامل</option>
                <option value="ابتدائي">ابتدائي</option>
                <option value="متوسط">متوسط</option>
                <option value="ثانوي">ثانوي</option>
                <option value="دولي">مسار دولي</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">المدينة / المنطقة</label>
              <input
                type="text"
                placeholder="مثال: الرياض"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1B5E4B]/60"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">بريد المشرف الرئيسي (اختياري)</label>
            <input
              type="email"
              dir="ltr"
              placeholder="admin@school.edu.sa"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-lg px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 text-left placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1B5E4B]/60"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="modal_is_active"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-[#1B5E4B] rounded border-slate-300 dark:border-slate-700 dark:bg-[#14171A] focus:ring-[#1B5E4B] cursor-pointer"
            />
            <label htmlFor="modal_is_active" className="text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
              تفعيل المدرسة مباشرةً بعد الإضافة
            </label>
          </div>

          {/* Footer Actions */}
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
                <span className="material-symbols-outlined text-[16px]">save</span>
              )}
              <span>{loading ? 'جارٍ الحفظ...' : 'حفظ المدرسة'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
