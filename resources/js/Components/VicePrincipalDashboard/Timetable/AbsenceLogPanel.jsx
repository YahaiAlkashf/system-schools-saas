import { useState } from 'react';
import axios from 'axios';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { PERIOD_LABELS } from '../../PrincipalDashboard/Timetable/timetableConstants';

const EMPTY_FORM = {
  teacherId: '',
  type: 'absence',
  periodNumber: '',
  reason: '',
  notes: '',
};

export default function AbsenceLogPanel({
  teachers,
  absences,
  absenceDate,
  absenceTypes,
  baseUrl,
  onDateChange,
  onDataUpdated,
  showToast,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await axios.post(`${baseUrl}/absences`, {
        teacher_user_id: Number(form.teacherId),
        absence_date: absenceDate,
        type: form.type,
        period_number: form.periodNumber === '' ? null : Number(form.periodNumber),
        reason: form.reason || null,
        notes: form.notes || null,
      });

      onDataUpdated(res.data.data);
      setForm(EMPTY_FORM);
      showToast?.('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setError(firstErr || err.response?.data?.message || 'تعذر تسجيل الغياب.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (absence) => {
    setDeletingId(absence.id);
    setError('');

    try {
      const res = await axios.delete(`${baseUrl}/absences/${absence.id}`);
      onDataUpdated(res.data.data);
      showToast?.('success', res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر حذف السجل.');
    } finally {
      setDeletingId(null);
    }
  };

  const typeOptions = Object.entries(absenceTypes || {});

  return (
    <div className="space-y-4">
      {/* Log form */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-4">
        <div className="border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">تسجيل غياب أو تأخر معلم</h3>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            اختر التاريخ ثم سجّل حالة المعلم، ويمكنك بعدها الانتقال إلى تبويب توزيع حصص الانتظار لإسناد بديل لحصصه.
          </p>
        </div>

        {error && (
          <div className="p-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              تاريخ الغياب أو التأخر
            </label>
            <input
              type="date"
              value={absenceDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">المعلم</label>
            <select
              required
              value={form.teacherId}
              onChange={(e) => update('teacherId', e.target.value)}
              className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
            >
              <option value="">— اختر المعلم —</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.subject ? `(${t.subject})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">نوع التسجيل</label>
            <select
              value={form.type}
              onChange={(e) => update('type', e.target.value)}
              className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
            >
              {typeOptions.length === 0 && <option value="absence">غياب</option>}
              {typeOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              الحصة (اتركها فارغة لليوم الدراسي كامل)
            </label>
            <select
              value={form.periodNumber}
              onChange={(e) => update('periodNumber', e.target.value)}
              className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
            >
              <option value="">اليوم الدراسي كامل</option>
              {Object.entries(PERIOD_LABELS).map(([number, label]) => (
                <option key={number} value={number}>
                  الحصة {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              سبب الغياب (اختياري)
            </label>
            <input
              type="text"
              value={form.reason}
              onChange={(e) => update('reason', e.target.value)}
              placeholder="مثال: إجازة مرضية"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              ملاحظات (اختياري)
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="ملاحظة قصيرة"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={saving || !form.teacherId}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              <span>{saving ? 'جاري التسجيل...' : 'تسجيل الحالة'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Log table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-[#1F3A5F] text-white">
          <div className="text-sm font-extrabold">سجل غياب وتأخر المعلمين</div>
          <div className="text-[11px] text-white/85">التاريخ: {absenceDate}</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#EEF2F7] dark:bg-[#14171A] text-[#1F3A5F] dark:text-[#93C5FD] font-bold">
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">المعلم</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">النوع</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">الحصة</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">السبب</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">ملاحظات</th>
                <th className="no-print py-2.5 px-2 border border-[#CBD5E1] dark:border-[#2B3036] w-14 text-center">حذف</th>
              </tr>
            </thead>
            <tbody>
              {absences.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-[#7A869A] border border-[#CBD5E1] dark:border-[#2B3036]"
                  >
                    لا توجد حالات غياب أو تأخر مسجلة في هذا التاريخ ({absenceDate}).
                  </td>
                </tr>
              ) : (
                absences.map((absence) => (
                  <tr key={absence.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] font-bold">
                      {absence.teacher_name}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          absence.type === 'absence'
                            ? 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#3B1F22] dark:text-[#FCA5A5]'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300'
                        }`}
                      >
                        {absence.type_label}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">
                      {absence.period_number ? `الحصة ${PERIOD_LABELS[absence.period_number] || absence.period_number}` : 'اليوم كامل'}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] text-[#5A6577]">
                      {absence.reason || '—'}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] text-[#5A6577]">
                      {absence.notes || '—'}
                    </td>
                    <td className="no-print py-2.5 px-2 border border-[#CBD5E1] dark:border-[#2B3036] text-center">
                      <button
                        type="button"
                        disabled={deletingId === absence.id}
                        onClick={() => handleDelete(absence)}
                        title="حذف السجل"
                        className="p-1 text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 rounded cursor-pointer disabled:opacity-50"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
