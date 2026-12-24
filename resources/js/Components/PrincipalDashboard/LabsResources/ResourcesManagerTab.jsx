import { useState } from 'react';
import axios from 'axios';
import {
  BeakerIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { confirmDialog } from '../../../Context/ConfirmContext';

export default function ResourcesManagerTab({
  resources = [],
  resourceTypes = [],
  apiBase = '/principal/labs-resources',
  onChanged,
  onNotify,
}) {
  const defaultType = resourceTypes[0]?.value || 'learning_resources';
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    type: defaultType,
    capacity: 30,
    location: '',
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: '',
      type: defaultType,
      capacity: 30,
      location: '',
    });
  };

  const handleEdit = (res) => {
    setEditingId(res.id);
    setForm({
      name: res.name || '',
      type: res.type || defaultType,
      capacity: res.capacity ?? 30,
      location: res.location || '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        type: form.type,
        capacity: form.capacity ? Number(form.capacity) : null,
        location: form.location || null,
      };
      const res = editingId
        ? await axios.put(`${apiBase}/resources/${editingId}`, payload)
        : await axios.post(`${apiBase}/resources`, payload);

      onNotify?.(res.data.message || 'تم حفظ المعمل / القاعة بنجاح.');
      resetForm();
      onChanged?.();
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      onNotify?.(firstErr || err.response?.data?.message || 'تعذر حفظ بيانات المرفق.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (res) => {
    const extraWarn =
      res.bookings_count > 0
        ? ` (يحتوي على ${res.bookings_count} حجزاً وسيتم حذفها معه)`
        : '';
    if (!(await confirmDialog(`هل أنت متأكد من حذف «${res.name}»${extraWarn}؟`))) return;

    setDeletingId(res.id);
    try {
      const resp = await axios.delete(`${apiBase}/resources/${res.id}`);
      onNotify?.(resp.data.message || 'تم حذف المعمل / القاعة.');
      if (editingId === res.id) resetForm();
      onChanged?.(res.id);
    } catch {
      onNotify?.('تعذر حذف المرفق.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Add / Edit Resource Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            {editingId ? (
              <>
                <PencilSquareIcon className="w-4 h-4 text-[#1B5E4B]" />
                <span>تعديل معمل / قاعة</span>
              </>
            ) : (
              <>
                <PlusIcon className="w-4 h-4 text-[#1B5E4B]" />
                <span>إضافة معمل / قاعة جديدة</span>
              </>
            )}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[11px] font-bold text-[#5A6577] hover:underline cursor-pointer"
            >
              إلغاء
            </button>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold mb-1">اسم المعمل أو القاعة *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="مثال: معمل الحاسب (1)، قاعة مصادر التعلم..."
            className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold mb-1">التصنيف / النوع *</label>
          <select
            value={form.type}
            onChange={(e) => {
              const selected = resourceTypes.find((t) => t.value === e.target.value);
              setForm((prev) => ({
                ...prev,
                type: e.target.value,
                capacity: !editingId && selected?.default_capacity ? selected.default_capacity : prev.capacity,
              }));
            }}
            className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          >
            {resourceTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold mb-1">السعة (طالب)</label>
            <input
              type="number"
              min={1}
              max={500}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1">الموقع / الدور</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="مثال: الدور الأول"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إضافة المرفق'}
        </button>
      </form>

      {/* School Resources List */}
      <div className="lg:col-span-8 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2.5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            <BeakerIcon className="w-4 h-4 text-[#1B5E4B]" />
            <span>المعامل والقاعات المسجلة بالمدرسة ({resources.length})</span>
          </h2>
        </div>

        {resources.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            لا توجد معامل أو قاعات مضافة بعد. أضف أول معمل أو قاعة من النموذج الجانبي للبدء بالحجز.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {resources.map((res) => (
              <div
                key={res.id}
                className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[10.5px] font-bold">
                      {res.type_label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(res)}
                        title="تعديل"
                        className="p-1 rounded text-[#1F3A5F] dark:text-[#93C5FD] hover:bg-[#EEF2F7] dark:hover:bg-[#252A30] cursor-pointer"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === res.id}
                        onClick={() => handleDelete(res)}
                        title="حذف"
                        className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 disabled:opacity-40 cursor-pointer"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{res.name}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                    <span>السعة: <strong className="font-mono">{res.capacity || '—'}</strong></span>
                    {res.location && <span>الموقع: <strong>{res.location}</strong></span>}
                    <span>الحجوزات: <strong className="font-mono text-[#1B5E4B] dark:text-[#7AC7AE]">{res.bookings_count ?? 0}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
