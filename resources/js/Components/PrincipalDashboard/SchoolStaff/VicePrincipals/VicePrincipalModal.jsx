import { useState, useEffect } from 'react';
import axios from 'axios';
import { XMarkIcon } from '@heroicons/react/24/outline';

const inputCls =
  'w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function VicePrincipalModal({ isOpen, onClose, initialData, onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    vp_track: 'general',
    national_id: '',
    job_number: '',
    qualification: 'بكالوريوس',
    specialty: '',
    hire_date: '',
    email: '',
    phone: '',
    password: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        vp_track: initialData.vp_track || 'general',
        national_id: initialData.national_id || '',
        job_number: initialData.job_number || '',
        qualification: initialData.qualification || 'بكالوريوس',
        specialty: initialData.specialty || '',
        hire_date: initialData.hire_date || '',
        email: initialData.email || '',
        phone: initialData.phone === '—' ? '' : initialData.phone || '',
        password: '',
      });
    } else {
      setForm({
        name: '',
        vp_track: 'general',
        national_id: '',
        job_number: '',
        qualification: 'بكالوريوس',
        specialty: '',
        hire_date: '',
        email: '',
        phone: '',
        password: '',
      });
    }
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const isEdit = Boolean(initialData);
  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);

      const payload = {
        name: form.name.trim(),
        vp_track: form.vp_track,
        national_id: form.national_id.trim() || null,
        job_number: form.job_number.trim() || null,
        qualification: form.qualification || null,
        specialty: form.specialty.trim() || null,
        hire_date: form.hire_date.trim() || null,
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password || null,
      };

      const res = isEdit
        ? await axios.put(`/principal/staff/vice-principals/${initialData.id}`, payload)
        : await axios.post('/principal/staff/vice-principals', payload);

      onSuccess(res.data.message || (isEdit ? 'تم تحديث بيانات الوكيل بنجاح.' : 'تم إضافة الوكيل بنجاح.'));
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
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036] shrink-0">
          <h3 className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">
            {isEdit ? 'تعديل بيانات الوكيل' : 'إضافة وكيل جديد'}
          </h3>
          <button type="button" onClick={onClose} className="text-[#8A94A6] hover:text-[#1A202C] dark:hover:text-white cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-[#B91C1C] dark:text-[#F87171] text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الاسم الكامل *</label>
              <input type="text" required value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="مثال: أ. فهد التميمي" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">مسار / تخصص الوكالة</label>
              <select value={form.vp_track} onChange={(e) => setField('vp_track', e.target.value)} className={inputCls}>
                <option value="general">وكيل شامل</option>
                <option value="educational">وكيل الشؤون التعليمية</option>
                <option value="school_affairs">وكيل الشؤون المدرسية</option>
                <option value="student_affairs">وكيل شؤون الطلاب</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">رقم الهوية الوطنية</label>
              <input type="text" dir="ltr" value={form.national_id} onChange={(e) => setField('national_id', e.target.value)} placeholder="10XXXXXXXX" className={`${inputCls} text-left font-mono`} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الرقم الوظيفي</label>
              <input type="text" dir="ltr" value={form.job_number} onChange={(e) => setField('job_number', e.target.value)} placeholder="43XXXX" className={`${inputCls} text-left font-mono`} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">المؤهل العلمي</label>
              <select value={form.qualification} onChange={(e) => setField('qualification', e.target.value)} className={inputCls}>
                <option value="بكالوريوس">بكالوريوس</option>
                <option value="ماجستير">ماجستير</option>
                <option value="دكتوراه">دكتوراه</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">التخصص</label>
              <input type="text" value={form.specialty} onChange={(e) => setField('specialty', e.target.value)} placeholder="إدارة تربوية..." className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">تاريخ التكليف</label>
              <input type="text" dir="ltr" value={form.hire_date} onChange={(e) => setField('hire_date', e.target.value)} placeholder="1445/01/01هـ" className={`${inputCls} text-left font-mono`} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">البريد الإلكتروني *</label>
              <input type="email" dir="ltr" required value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="vp@school.edu.sa" className={`${inputCls} text-left`} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">رقم الجوال</label>
              <input type="tel" dir="ltr" value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="0501234567" className={`${inputCls} text-left`} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                {isEdit ? 'كلمة مرور جديدة (اختياري)' : 'كلمة المرور *'}
              </label>
              <input type="password" dir="ltr" required={!isEdit} minLength={6} value={form.password} onChange={(e) => setField('password', e.target.value)} placeholder="••••••" className={`${inputCls} text-left`} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            <button type="button" onClick={onClose} disabled={saving} className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-[#4A5568] dark:text-[#D1D5DB] text-xs font-semibold hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] cursor-pointer">
              إلغاء
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold cursor-pointer disabled:opacity-50">
              {saving ? 'جارٍ الحفظ...' : (isEdit ? 'حفظ التعديلات' : 'حفظ')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
