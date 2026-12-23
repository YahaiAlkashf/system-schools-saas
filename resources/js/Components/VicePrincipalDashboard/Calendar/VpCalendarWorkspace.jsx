import { confirmDialog } from '../../../Context/ConfirmContext';
import { useMemo, useState } from 'react';
import axios from 'axios';
import {
  CalendarDaysIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { EventTypeIcon, eventBadgeStyle } from '../../PrincipalDashboard/Calendar/calendarUtils';
import AddCalendarEventModal from '../../PrincipalDashboard/Calendar/AddCalendarEventModal';

export default function VpCalendarWorkspace({ initialSummary, initialEvents }) {
  const [events, setEvents] = useState(initialEvents || []);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const handleAddEvent = async (payload) => {
    setSaving(true);
    try {
      const res = await axios.post('/vice-principal/calendar/events', payload);
      setEvents((prev) =>
        [...prev, res.data.event].sort((a, b) => a.start_date.localeCompare(b.start_date))
      );
      setShowAdd(false);
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      showToast('error', firstErr || err.response?.data?.message || 'تعذر إضافة الفعالية.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!(await confirmDialog('هل تريد حذف هذه الفعالية المدرسية؟'))) return;
    try {
      const res = await axios.delete(`/vice-principal/calendar/events/${id}`);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر حذف الفعالية.');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.notes || '').toLowerCase().includes(q) ||
        e.start_date.includes(q)
    );
  }, [events, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            التقويم الدراسي {initialSummary?.academic_year ? `(${initialSummary.academic_year})` : ''}
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            متابعة الإجازات والاختبارات والفعاليات المدرسية مع إمكانية إضافة فعاليات خاصة بمسارك.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>إضافة فعالية مدرسية</span>
        </button>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-md text-xs font-semibold border ${
            toast.type === 'success'
              ? 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#B7DFCF] text-[#1B5E4B] dark:text-[#7AC7AE]'
              : 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5]'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Search */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
        <div className="relative max-w-md">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث في التقويم والفعاليات..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>
      </div>

      {/* Events List */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#7A869A]">
            <CalendarDaysIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
            لا توجد أحداث أو فعاليات مسجلة حالياً.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
            {filtered.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5 shrink-0">
                    <EventTypeIcon type={ev.type} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                      {ev.title}
                    </div>
                    {ev.notes && (
                      <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
                        {ev.notes}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${eventBadgeStyle(ev.type)}`}
                  >
                    {ev.type_label}
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#1F3A5F] dark:text-[#93C5FD]">
                    {ev.start_date}
                    {ev.end_date && ev.end_date !== ev.start_date ? ` → ${ev.end_date}` : ''}
                  </span>
                  {ev.is_school_event && (
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(ev.id)}
                      className="p-1 text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 rounded cursor-pointer"
                      title="حذف الفعالية"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddCalendarEventModal
          saving={saving}
          onSave={handleAddEvent}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  );
}
