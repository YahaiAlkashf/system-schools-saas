import { useState, useEffect } from 'react';
import axios from 'axios';

export default function TeacherModal({ isOpen, onClose, initialData, onSuccess }) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setSubject(initialData.subject === '—' ? '' : initialData.subject || '');
      setEmail(initialData.email || '');
      setPhone(initialData.phone === '—' ? '' : initialData.phone || '');
      setPassword('');
    } else {
      setName('');
      setSubject('');
      setEmail('');
      setPhone('');
      setPassword('');
    }
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);

      const payload = {
        name: name.trim(),
        subject: subject.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        password: password || null,
      };

      const res = isEdit
        ? await axios.put(`/principal/staff/teachers/${initialData.id}`, payload)
        : await axios.post('/principal/staff/teachers', payload);

      onSuccess(res.data.message || (isEdit ? 'تم تحديث بيانات المعلم بنجاح.' : 'تم إضافة المعلم بنجاح.'));
      onClose();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstError = errors ? Object.values(errors)[0]?.[0] : null;
      setError(firstError || err.response?.data?.message || 'حدث خطأ أثناء حفظ البيانات.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-md shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <h3 className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">
            {isEdit ? 'تعديل بيانات المعلم' : 'إضافة معلم جديد'}
          </h3>
          <button type="button" onClick={onClose} className="text-[#8A94A6] hover:text-[#1A202C] dark:hover:text-white cursor-pointer">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-[#B91C1C] dark:text-[#F87171] text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم المعلم الكامل *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: أ. فيصل العتيبي"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">المادة الدراسية *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="مثال: الرياضيات"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">البريد الإلكتروني *</label>
              <input
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@school.edu.sa"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] text-left focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">رقم الجوال</label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0501234567"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] text-left focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
              {isEdit ? 'كلمة المرور الجديدة (اختياري)' : 'كلمة المرور *'}
            </label>
            <input
              type="password"
              dir="ltr"
              required={!isEdit}
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] text-left focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-[#4A5568] dark:text-[#D1D5DB] text-xs font-semibold hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'جارٍ الحفظ...' : (isEdit ? 'حفظ التعديلات' : 'حفظ')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
