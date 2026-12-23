import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState } from 'react';
import axios from 'axios';
import {
  CalendarDaysIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { eventBadgeStyle } from '../../PrincipalDashboard/Calendar/calendarUtils';

export default function CounselorCalendarWorkspace({ initialSummary, initialEvents = [] }) {
  const [events, setEvents] = useState(initialEvents);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', start_date: '', end_date: '', term: '1', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const filtered = events.filter((ev) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(ev.title || '').toLowerCase().includes(q) ||
      String(ev.notes || '').toLowerCase().includes(q)
    );
  });

  const handleAddEvent = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await axios.post('/counselor/calendar/events', {
        title: form.title,
        start_date: form.start_date,
        end_date: form.end_date || null,
        term: form.term ? Number(form.term) : null,
        notes: form.notes || null,
      });
      setEvents((prev) => [...prev, res.data.event].sort((a, b) => a.start_date.localeCompare(b.start_date)));
      setForm({ title: '', start_date: '', end_date: '', term: '1', notes: '' });
      setShowAdd(false);
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(errors ? Object.values(errors).flat()[0] : err.response?.data?.message || 'تعذر إضافة الفعالية.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ev) => {
    if (!(await confirmDialog(`حذف الفعالية «${ev.title}»؟`))) return;
    try {
      await axios.delete(`/counselor/calendar/events/${ev.id}`);
      setEvents((prev) => prev.filter((item) => item.id !== ev.id));
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">التقويم الدراسي وبرامج التوجيه</h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            استعراض الأسابيع الدراسية والإجازات ومواعيد الاختبارات مع إمكانية إضافة فعاليات التوجيه الطلابي
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>إضافة فعالية توجيه</span>
        </button>
      </div>

      {initialSummary?.current_term && (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CalendarDaysIcon className="w-6 h-6 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <div>
              <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                {initialSummary.current_term.label}
              </div>
              {initialSummary.next_event && (
                <div className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                  الحدث القادم: {initialSummary.next_event.title} ({initialSummary.next_event.start_date})
                </div>
              )}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold font-mono">
            {events.length} فعالية
          </span>
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAddEvent}
          className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-3"
        >
          <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">إضافة فعالية / أسبوع توعوي جديد</div>
          {error && <div className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="عنوان الفعالية (مثال: الأسبوع التمهيدي / اليوم العالمي للصحة النفسية)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="md:col-span-3 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
            <input
              type="date"
              required
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
            <select
              value={form.term}
              onChange={(e) => setForm({ ...form, term: e.target.value })}
              className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            >
              <option value="1">الفصل الأول</option>
              <option value="2">الفصل الثاني</option>
              <option value="3">الفصل الثالث</option>
            </select>
            <input
              type="text"
              placeholder="ملاحظات اختيارية"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="md:col-span-3 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ الفعالية'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-3">
        <div className="relative">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في الفعاليات والمناسبات..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">لا توجد فعاليات مطابقة.</div>
        ) : (
          filtered.map((ev) => (
            <div key={ev.id} className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">{ev.title}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${eventBadgeStyle(ev.type)}`}>
                    {ev.type_label}
                  </span>
                </div>
                <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] font-mono">
                  {ev.start_date} {ev.end_date ? `⟵ ${ev.end_date}` : ''}
                </div>
                {ev.notes && <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{ev.notes}</div>}
              </div>

              {ev.is_school_event && (
                <button
                  type="button"
                  onClick={() => handleDelete(ev)}
                  className="p-1.5 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] cursor-pointer shrink-0"
                  title="حذف الفعالية"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
