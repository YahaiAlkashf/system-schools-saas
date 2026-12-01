import { useState, useEffect, useMemo } from 'react';
import { TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { PERIOD_LABELS, WEEK_DAYS } from './timetableConstants';

export default function EditSlotModal({
  slot,
  teachers,
  entries,
  saving,
  error,
  onSave,
  onDelete,
  onClose,
}) {
  const [teacherId, setTeacherId] = useState('');
  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');

  useEffect(() => {
    if (slot?.entry) {
      setTeacherId(slot.entry.teacher_user_id ? String(slot.entry.teacher_user_id) : '');
      setSubject(slot.entry.subject || '');
      setRoom(slot.entry.room || '');
    } else {
      setTeacherId('');
      setSubject('');
      setRoom('');
    }
  }, [slot]);

  // Detect teachers already teaching in another classroom at the same day & period
  const busyMap = useMemo(() => {
    const map = {};
    if (!slot) return map;
    entries.forEach((e) => {
      if (
        e.day_of_week === slot.day &&
        e.period_number === slot.period &&
        e.classroom_id !== slot.classroom.id &&
        e.teacher_user_id
      ) {
        map[e.teacher_user_id] = e.classroom_name;
      }
    });
    return map;
  }, [entries, slot]);

  if (!slot) return null;

  const dayLabel = WEEK_DAYS.find((d) => d.key === slot.day)?.label || '';

  const handleTeacherSelect = (val) => {
    setTeacherId(val);
    if (!subject && val) {
      const t = teachers.find((x) => String(x.id) === val);
      if (t?.subject) setSubject(t.subject);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      classroom_id: slot.classroom.id,
      day_of_week: slot.day,
      period_number: slot.period,
      teacher_user_id: teacherId ? Number(teacherId) : null,
      subject: subject.trim(),
      room: room.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-md p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              {slot.entry ? 'تعديل حصة في الجدول' : 'تعيين حصة جديدة'}
            </h3>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              {slot.classroom.name} • يوم {dayLabel} • الحصة {PERIOD_LABELS[slot.period] || slot.period}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#7A869A] cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <div className="p-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              المعلم (يظهر تلقائياً إن كان متاحاً أم مشغولاً)
            </label>
            <select
              value={teacherId}
              onChange={(e) => handleTeacherSelect(e.target.value)}
              className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs"
            >
              <option value="">— بدون معلم محدد —</option>
              {teachers.map((t) => {
                const conflictClass = busyMap[t.id];
                return (
                  <option key={t.id} value={t.id} disabled={Boolean(conflictClass)}>
                    {t.name}
                    {t.subject ? ` (${t.subject})` : ''}
                    {conflictClass
                      ? ` — [مشغول في ${conflictClass}]`
                      : ` — [${t.assigned_count}/${t.weekly_quota} حصة]`}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              المادة الدراسية *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثال: الرياضيات / لغتي / العلوم"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              القاعة / المعمل (اختياري)
            </label>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="مثال: معمل الحاسب / الصالة الرياضية"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
            {slot.entry ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => onDelete(slot.entry.id)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <TrashIcon className="w-4 h-4" />
                <span>تفريغ الحصة</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'جاري الحفظ...' : 'حفظ الحصة'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
