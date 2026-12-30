import { useState, useEffect } from 'react';
import axios from 'axios';
import { XMarkIcon } from '@heroicons/react/24/outline';

const inputCls =
  'w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function TeacherModal({ isOpen, onClose, initialData, onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    staff_type_code: 'T',
    subject: '',
    national_id: '',
    job_number: '',
    job_title: 'معلم ممارس',
    rank_level: '',
    current_work: 'معلم',
    specialty: '',
    qualification: 'بكالوريوس',
    qualification_date: '',
    professional_license: 'نعم',
    weekly_quota: '',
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
        staff_type_code: initialData.staff_type_code || 'T',
        subject: initialData.subject === '—' ? '' : initialData.subject || '',
        national_id: initialData.national_id || '',
        job_number: initialData.job_number || '',
        job_title: initialData.job_title || 'معلم ممارس',
        rank_level: initialData.rank_level || '',
        current_work: initialData.current_work || 'معلم',
        specialty: initialData.specialty || '',
        qualification: initialData.qualification || 'بكالوريوس',
        qualification_date: initialData.qualification_date || '',
        professional_license: initialData.professional_license || 'نعم',
        weekly_quota: initialData.weekly_quota ?? '',
        hire_date: initialData.hire_date || '',
        email: initialData.email || '',
        phone: initialData.phone === '—' ? '' : initialData.phone || '',
        password: '',
      });
    } else {
      setForm({
        name: '',
        staff_type_code: 'T',
        subject: '',
        national_id: '',
        job_number: '',
        job_title: 'معلم ممارس',
        rank_level: '',
        current_work: 'معلم',
        specialty: '',
        qualification: 'بكالوريوس',
        qualification_date: '',
        professional_license: 'نعم',
        weekly_quota: '',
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
        staff_type_code: form.staff_type_code || 'T',
        subject: form.subject.trim(),
        national_id: form.national_id.trim() || null,
        job_number: form.job_number.trim() || null,
        job_title: form.job_title.trim() || 'معلم ممارس',
        rank_level: form.rank_level.trim() || null,
        current_work: form.current_work.trim() || 'معلم',
        specialty: form.specialty.trim() || form.subject.trim(),
        qualification: form.qualification || 'بكالوريوس',
        qualification_date: form.qualification_date.trim() || null,
        professional_license: form.professional_license || 'نعم',
        weekly_quota: form.weekly_quota !== '' ? Number(form.weekly_quota) : null,
        hire_date: form.hire_date.trim() || null,
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password || null,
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
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-2xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036] shrink-0">
          <h3 className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">
            {isEdit ? 'تعديل ملف المعلم' : 'إضافة معلم جديد'}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-3">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">فئة المنسوب / التخصص الوظيفي (الترقيم الموحد)</label>
              <select value={form.staff_type_code} onChange={(e) => setField('staff_type_code', e.target.value)} className={inputCls}>
                <option value="T">T — معلم / معلمة (بوابة المعلمين)</option>
                <option value="A">A — رائد / رائدة نشاط طلابي (بوابة المعلمين والمتخصصين)</option>
                <option value="L">L — أمين مصادر / محضر مختبر (بوابة المعلمين والمتخصصين)</option>
                <option value="S">S — معلم تربية خاصة / موهوبين (بوابة المعلمين والمتخصصين)</option>
                <option value="M">M — منسق التعليم المهني (بوابة المعلمين والمتخصصين)</option>
              </select>
            </div>
            <div className="space-y-1 sm:col-span-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم المعلم الكامل *</label>
              <input type="text" required value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="مثال: أ. فيصل العتيبي" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">السجل المدني / الهوية</label>
              <input type="text" dir="ltr" value={form.national_id} onChange={(e) => setField('national_id', e.target.value)} placeholder="10XXXXXXXX" className={`${inputCls} text-left font-mono`} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الرقم الوظيفي (فارس)</label>
              <input type="text" dir="ltr" value={form.job_number} onChange={(e) => setField('job_number', e.target.value)} placeholder="43XXXX" className={`${inputCls} text-left font-mono`} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">المادة الدراسية *</label>
              <input type="text" required value={form.subject} onChange={(e) => setField('subject', e.target.value)} placeholder="مثال: الرياضيات" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">التخصص</label>
              <input type="text" value={form.specialty} onChange={(e) => setField('specialty', e.target.value)} placeholder="مثال: رياضيات" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">المؤهل العلمي</label>
              <select value={form.qualification} onChange={(e) => setField('qualification', e.target.value)} className={inputCls}>
                <option value="بكالوريوس">بكالوريوس</option>
                <option value="ماجستير">ماجستير</option>
                <option value="دكتوراه">دكتوراه</option>
                <option value="دبلوم تربوي">دبلوم تربوي</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الرتبة / المسمى الوظيفي</label>
              <select value={form.job_title} onChange={(e) => setField('job_title', e.target.value)} className={inputCls}>
                <option value="معلم ممارس">معلم ممارس</option>
                <option value="معلم متقدم">معلم متقدم</option>
                <option value="معلم خبير">معلم خبير</option>
                <option value="معلم مساعد">معلم مساعد</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">المستوى والدرجة (فارس)</label>
              <input type="text" value={form.rank_level} onChange={(e) => setField('rank_level', e.target.value)} placeholder="مثال: المستوى 2 - الدرجة 4" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">النصاب الأسبوعي (حصص)</label>
              <input type="number" min="0" max="45" value={form.weekly_quota} onChange={(e) => setField('weekly_quota', e.target.value)} placeholder="24" className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">تاريخ المؤهل</label>
              <input type="text" dir="ltr" value={form.qualification_date} onChange={(e) => setField('qualification_date', e.target.value)} placeholder="1438هـ" className={`${inputCls} text-left font-mono`} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">تاريخ المباشرة</label>
              <input type="text" dir="ltr" value={form.hire_date} onChange={(e) => setField('hire_date', e.target.value)} placeholder="1440/01/01هـ" className={`${inputCls} text-left font-mono`} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الرخصة المهنية</label>
              <select value={form.professional_license} onChange={(e) => setField('professional_license', e.target.value)} className={inputCls}>
                <option value="نعم">نعم (سارية)</option>
                <option value="لا">لا</option>
                <option value="قيد التجديد">قيد التجديد</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">البريد الإلكتروني *</label>
              <input type="email" dir="ltr" required value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="teacher@school.edu.sa" className={`${inputCls} text-left`} />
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
