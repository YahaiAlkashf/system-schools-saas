import { useState, useEffect } from 'react';
import axios from 'axios';
import { XMarkIcon } from '@heroicons/react/24/outline';

const inputCls =
  'w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function StudentModal({ isOpen, onClose, initialData, onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    national_id: '',
    birth_date: '',
    nationality: 'سعودي',
    academic_year: '1448-1449',
    grade: '',
    classroom: '',
    guardian_name: '',
    guardian_relation: 'الأب',
    parent_phone: '',
    emergency_phone: '',
    health_status: 'سليم',
    chronic_diseases: '',
    transport_type: 'سيارة خاصة',
    address: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        national_id: initialData.national_id || '',
        birth_date: initialData.birth_date || '',
        nationality: initialData.nationality || 'سعودي',
        academic_year: initialData.academic_year || '1448-1449',
        grade: initialData.grade || '',
        classroom: initialData.classroom || '',
        guardian_name: initialData.guardian_name || '',
        guardian_relation: initialData.guardian_relation || 'الأب',
        parent_phone: initialData.parent_phone || '',
        emergency_phone: initialData.emergency_phone || '',
        health_status: initialData.health_status || 'سليم',
        chronic_diseases: initialData.chronic_diseases || '',
        transport_type: initialData.transport_type || 'سيارة خاصة',
        address: initialData.address || '',
      });
    } else {
      setForm({
        name: '',
        national_id: '',
        birth_date: '',
        nationality: 'سعودي',
        academic_year: '1448-1449',
        grade: '',
        classroom: '',
        guardian_name: '',
        guardian_relation: 'الأب',
        parent_phone: '',
        emergency_phone: '',
        health_status: 'سليم',
        chronic_diseases: '',
        transport_type: 'سيارة خاصة',
        address: '',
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
        national_id: form.national_id.trim() || null,
        birth_date: form.birth_date || null,
        nationality: form.nationality.trim() || null,
        academic_year: form.academic_year.trim(),
        grade: form.grade.trim() || null,
        classroom: form.classroom.trim(),
        guardian_name: form.guardian_name.trim() || null,
        guardian_relation: form.guardian_relation || null,
        parent_phone: form.parent_phone.trim(),
        emergency_phone: form.emergency_phone.trim() || null,
        health_status: form.health_status || null,
        chronic_diseases: form.chronic_diseases.trim() || null,
        transport_type: form.transport_type || null,
        address: form.address.trim() || null,
      };

      const res = isEdit
        ? await axios.put(`/principal/staff/students/${initialData.id}`, payload)
        : await axios.post('/principal/staff/students', payload);

      onSuccess(res.data.message || (isEdit ? 'تم تحديث بيانات الطالب بنجاح.' : 'تم تسجيل بيانات الطالب بنجاح.'));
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
          <div>
            <h3 className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">
              {isEdit ? 'تعديل ملف الطالب الشامل' : 'إضافة طالب جديد'}
            </h3>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              تسجيل بيانات الطالب وولي الأمر والحالة الصحية والنقل (بدون حساب دخول)
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#8A94A6] hover:text-[#1A202C] dark:hover:text-white cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-[#B91C1C] dark:text-[#F87171] text-xs">
              {error}
            </div>
          )}

          {/* Personal & Academic */}
          <div className="text-[11.5px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1">
            البيانات الشخصية والدراسية
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم الطالب الكامل *</label>
              <input type="text" required value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="مثال: عبد الله بن محمد السهلي" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">رقم الهوية الوطنية / الإقامة</label>
              <input type="text" dir="ltr" value={form.national_id} onChange={(e) => setField('national_id', e.target.value)} placeholder="11XXXXXXXX" className={`${inputCls} text-left font-mono`} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">تاريخ الميلاد</label>
              <input type="date" value={form.birth_date} onChange={(e) => setField('birth_date', e.target.value)} className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الجنسية</label>
              <input type="text" value={form.nationality} onChange={(e) => setField('nationality', e.target.value)} placeholder="سعودي" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">العام الدراسي *</label>
              <input type="text" required value={form.academic_year} onChange={(e) => setField('academic_year', e.target.value)} placeholder="1448-1449" className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الصف الدراسي</label>
              <input type="text" value={form.grade} onChange={(e) => setField('grade', e.target.value)} placeholder="مثال: الصف السادس الابتدائي" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الفصل *</label>
              <input type="text" required value={form.classroom} onChange={(e) => setField('classroom', e.target.value)} placeholder="مثال: السادس - أ" className={inputCls} />
            </div>
          </div>

          {/* Guardian & Contact */}
          <div className="text-[11.5px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1 pt-1">
            بيانات ولي الأمر والتواصل
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم ولي الأمر</label>
              <input type="text" value={form.guardian_name} onChange={(e) => setField('guardian_name', e.target.value)} placeholder="مثال: محمد بن سعد السهلي" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">صلة القرابة</label>
              <select value={form.guardian_relation} onChange={(e) => setField('guardian_relation', e.target.value)} className={inputCls}>
                <option value="الأب">الأب</option>
                <option value="الأم">الأم</option>
                <option value="الأخ">الأخ</option>
                <option value="الجد">الجد</option>
                <option value="العم">العم</option>
                <option value="ولي أمر آخر">ولي أمر آخر</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">رقم جوال ولي الأمر *</label>
              <input type="tel" dir="ltr" required value={form.parent_phone} onChange={(e) => setField('parent_phone', e.target.value)} placeholder="0550000000" className={`${inputCls} text-left`} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">رقم الطوارئ البديل</label>
              <input type="tel" dir="ltr" value={form.emergency_phone} onChange={(e) => setField('emergency_phone', e.target.value)} placeholder="0500000000" className={`${inputCls} text-left`} />
            </div>
          </div>

          {/* Health & Transport */}
          <div className="text-[11.5px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1 pt-1">
            الحالة الصحية والنقل والعنوان
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الحالة الصحية</label>
              <select value={form.health_status} onChange={(e) => setField('health_status', e.target.value)} className={inputCls}>
                <option value="سليم">سليم</option>
                <option value="حالة صحية مزمنة">حالة صحية مزمنة</option>
                <option value="حساسية غذائية / دوائية">حساسية غذائية / دوائية</option>
                <option value="يحتاج متابعة خاصة">يحتاج متابعة خاصة</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">وسيلة النقل</label>
              <select value={form.transport_type} onChange={(e) => setField('transport_type', e.target.value)} className={inputCls}>
                <option value="سيارة خاصة">سيارة خاصة (ولي الأمر)</option>
                <option value="نقل مدرسي">نقل مدرسي (حافلة)</option>
                <option value="مشياً على الأقدام">مشياً على الأقدام</option>
                <option value="نقل خاص">نقل خاص</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الحي / العنوان المختصر</label>
              <input type="text" value={form.address} onChange={(e) => setField('address', e.target.value)} placeholder="مثال: حي الياسمين" className={inputCls} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">ملاحظات صحية / أمراض مزمنة</label>
              <input type="text" value={form.chronic_diseases} onChange={(e) => setField('chronic_diseases', e.target.value)} placeholder="مثال: ربو، سكري، حساسية..." className={inputCls} />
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
