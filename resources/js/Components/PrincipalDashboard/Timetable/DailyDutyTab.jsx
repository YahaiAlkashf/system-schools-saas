import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState } from 'react';
import axios from 'axios';
import {
  PlusIcon,
  PrinterIcon,
  ShieldCheckIcon,
  SparklesIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import TimetableStampFooter from './TimetableStampFooter';

const DAYS = [
  { key: 0, label: 'الأحد' },
  { key: 1, label: 'الإثنين' },
  { key: 2, label: 'الثلاثاء' },
  { key: 3, label: 'الأربعاء' },
  { key: 4, label: 'الخميس' },
];

export default function DailyDutyTab({
  teachers = [],
  dailyDuties = [],
  dutySlots = [],
  schoolName = '',
  apiBase = '/principal/timetable',
  onDataUpdated,
  onNotify,
}) {
  const [dayOfWeek, setDayOfWeek] = useState('0');
  const [slotType, setSlotType] = useState(dutySlots[0]?.value || 'morning');
  const [teacherId, setTeacherId] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [distributing, setDistributing] = useState(false);

  const slots = dutySlots.length
    ? dutySlots
    : [
        { value: 'morning', label: 'الإشراف الصباحي والاصطفاف' },
        { value: 'recess', label: 'إشراف الفسح والساحة' },
        { value: 'dismissal', label: 'مناوبة الانصراف والبوابة' },
      ];

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!teacherId) return;
    setSaving(true);
    try {
      const res = await axios.post(`${apiBase}/duties`, {
        day_of_week: Number(dayOfWeek),
        slot_type: slotType,
        teacher_user_id: Number(teacherId),
        location: location.trim() || null,
      });
      onDataUpdated(res.data.data);
      setTeacherId('');
      setLocation('');
      onNotify?.('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      onNotify?.('error', firstErr || err.response?.data?.message || 'تعذر إضافة المناوب.');
    } finally {
      setSaving(false);
    }
  };

  const handleAutoDistribute = async () => {
    if (
      dailyDuties.length > 0 &&
      !await confirmDialog('سيتم إعادة توزيع جدول المناوبة الأسبوعي بالكامل بعدالة على المعلمين. هل تريد المتابعة؟')
    ) {
      return;
    }
    setDistributing(true);
    try {
      const res = await axios.post(`${apiBase}/duties/auto-distribute`);
      onDataUpdated(res.data.data);
      onNotify?.('success', res.data.message);
    } catch (err) {
      onNotify?.('error', err.response?.data?.message || 'تعذر التوزيع التلقائي.');
    } finally {
      setDistributing(false);
    }
  };

  const handleDelete = async (dutyId) => {
    try {
      const res = await axios.delete(`${apiBase}/duties/${dutyId}`);
      onDataUpdated(res.data.data);
      onNotify?.('success', res.data.message);
    } catch {
      onNotify?.('error', 'تعذر حذف المناوبة.');
    }
  };

  const getCellDuties = (dayKey, slotKey) =>
    dailyDuties.filter((d) => d.day_of_week === dayKey && d.slot_type === slotKey);

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheckIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <div>
              <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                جدول المناوبة والإشراف اليومي التفاعلي
              </h2>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                توزيع الإشراف الصباحي وإشراف الفسح ومناوبة الانصراف بعدالة على معلمي المدرسة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={distributing || teachers.length === 0}
              onClick={handleAutoDistribute}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <SparklesIcon className="w-4 h-4" />
              <span>{distributing ? 'جاري التوزيع...' : 'توزيع عادل تلقائي'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold cursor-pointer"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>طباعة الجدول A4</span>
            </button>
          </div>
        </div>

        {/* Manual Add Row */}
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            className="md:col-span-2 px-2.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
          >
            {DAYS.map((d) => (
              <option key={d.key} value={d.key}>{d.label}</option>
            ))}
          </select>

          <select
            value={slotType}
            onChange={(e) => setSlotType(e.target.value)}
            className="md:col-span-3 px-2.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
          >
            {slots.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>

          <select
            required
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            className="md:col-span-3 px-2.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
          >
            <option value="">-- اختر المعلم المناوب --</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} {t.subject ? `(${t.subject})` : ''}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="الموقع (الساحة / البوابة / الدور الأول...)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="md:col-span-2 px-2.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]"
          />

          <button
            type="submit"
            disabled={saving || !teacherId}
            className="md:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-md bg-[#1F3A5F] hover:bg-[#162B47] text-white font-semibold cursor-pointer disabled:opacity-50"
          >
            <PlusIcon className="w-4 h-4" />
            <span>{saving ? 'إضافة...' : 'إضافة مناوب'}</span>
          </button>
        </form>
      </div>

      {/* Printable Weekly Matrix */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              جدول المناوبة والإشراف اليومي — {schoolName}
            </div>
            <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              إجمالي المناوبات المسجلة: <strong className="font-mono">{dailyDuties.length}</strong>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                <th className="py-3 px-4 font-bold w-28 border-l border-[#E2E6EC] dark:border-[#2B3036]">اليوم</th>
                {slots.map((s) => (
                  <th key={s.value} className="py-3 px-4 font-bold border-l border-[#E2E6EC] dark:border-[#2B3036] last:border-l-0">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
              {DAYS.map((day) => (
                <tr key={day.key} className="align-top">
                  <td className="py-3 px-4 font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] bg-[#F9FAFB] dark:bg-[#171A1E] border-l border-[#E2E6EC] dark:border-[#2B3036]">
                    {day.label}
                  </td>
                  {slots.map((slot) => {
                    const cellItems = getCellDuties(day.key, slot.value);
                    return (
                      <td
                        key={slot.value}
                        className="py-2.5 px-3 border-l border-[#E2E6EC] dark:border-[#2B3036] last:border-l-0"
                      >
                        {cellItems.length === 0 ? (
                          <span className="text-[11px] text-[#9AA3AF]">—</span>
                        ) : (
                          <div className="space-y-1.5">
                            {cellItems.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-start justify-between gap-2 px-2.5 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#BFE0D2] dark:border-[#2D8A6E]/50"
                              >
                                <div className="min-w-0">
                                  <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                                    {item.teacher_name}
                                  </div>
                                  {item.location && (
                                    <div className="text-[10.5px] text-[#1B5E4B] dark:text-[#7AC7AE]">
                                      {item.location}
                                    </div>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  className="no-print text-[#B91C1C] hover:bg-white/60 rounded p-0.5 cursor-pointer shrink-0"
                                  title="إزالة"
                                >
                                  <XMarkIcon className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TimetableStampFooter />
      </div>
    </div>
  );
}
