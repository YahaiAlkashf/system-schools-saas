import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { CalendarDaysIcon, PlusIcon, SparklesIcon, TrashIcon } from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function ClassroomVisitsTab({ teachers = [], classrooms = [] }) {
  const [visits, setVisits] = useState([]);
  const visitsPag = usePagination(visits, 10);
  const [observers, setObservers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const [form, setForm] = useState({
    observer_role: 'principal',
    observer_user_id: '',
    teacher_user_id: teachers[0]?.id || '',
    classroom_id: classrooms[0]?.id || '',
    visit_date: new Date().toISOString().slice(0, 10),
    period_number: 1,
    subject: '',
    notes: '',
  });

  const fetchVisits = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/principal/timetable/classroom-visits', {
        params: { observer_role: roleFilter || undefined },
      });
      setVisits(data.visits || []);
      setObservers(data.observers || []);
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    fetchVisits();
  }, [fetchVisits]);

  const handleStore = async (e) => {
    e.preventDefault();
    if (!form.teacher_user_id) return;
    try {
      setSaving(true);
      setMsg(null);
      const { data } = await axios.post('/principal/timetable/classroom-visits', {
        ...form,
        observer_user_id: form.observer_user_id ? Number(form.observer_user_id) : null,
        teacher_user_id: Number(form.teacher_user_id),
        classroom_id: form.classroom_id ? Number(form.classroom_id) : null,
        period_number: Number(form.period_number),
      });
      setMsg(data.message);
      fetchVisits();
    } catch (err) {
      setMsg(err.response?.data?.message || 'تعذر جدولة الزيارة.');
    } finally {
      setSaving(false);
    }
  };

  const handleAutoGenerate = async () => {
    try {
      setSaving(true);
      setMsg(null);
      const { data } = await axios.post('/principal/timetable/classroom-visits/auto-generate');
      setMsg(data.message);
      fetchVisits();
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (visit) => {
    await axios.put(`/principal/timetable/classroom-visits/${visit.id}`, {
      status: 'completed',
      rating_score: 95,
    });
    fetchVisits();
  };

  const handleDelete = async (visit) => {
    await axios.delete(`/principal/timetable/classroom-visits/${visit.id}`);
    fetchVisits();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CalendarDaysIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <div>
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                خطة الزيارات الصفية (مدير المدرسة ووكيل المدرسة)
              </h3>
              <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                توزيع عادل للزيارات الصفية بين المدير والوكيل مع إمكانية التوليد التلقائي من الجدول المدرسي.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handleAutoGenerate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>توليد خطة زيارات أسبوعية تلقائياً (المدير والوكيل)</span>
          </button>
        </div>

        {msg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {msg}
          </div>
        )}

        <form onSubmit={handleStore} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <select
            value={form.observer_role}
            onChange={(e) => setForm((p) => ({ ...p, observer_role: e.target.value }))}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs"
          >
            <option value="principal">مدير / مديرة المدرسة</option>
            <option value="vice_principal">وكيل / وكيلة المدرسة</option>
          </select>

          <select
            value={form.observer_user_id}
            onChange={(e) => setForm((p) => ({ ...p, observer_user_id: e.target.value }))}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs"
          >
            <option value="">القائم بالزيارة (تلقائي)</option>
            {observers.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>

          <select
            required
            value={form.teacher_user_id}
            onChange={(e) => setForm((p) => ({ ...p, teacher_user_id: e.target.value }))}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs"
          >
            <option value="">اختر المعلم...</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <select
            value={form.classroom_id}
            onChange={(e) => setForm((p) => ({ ...p, classroom_id: e.target.value }))}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs"
          >
            <option value="">الفصل...</option>
            {classrooms.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <input
            type="date"
            required
            value={form.visit_date}
            onChange={(e) => setForm((p) => ({ ...p, visit_date: e.target.value }))}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs"
          />

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-xs font-bold cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>إضافة زيارة</span>
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold">سجل الزيارات الصفية ({visits.length})</h4>
          <div className="flex items-center gap-1.5 text-xs">
            {[
              { value: '', label: 'الكل' },
              { value: 'principal', label: 'زيارات المدير' },
              { value: 'vice_principal', label: 'زيارات الوكيل' },
            ].map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setRoleFilter(f.value)}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  roleFilter === f.value ? 'bg-[#1B5E4B] text-white' : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-6 text-center text-xs text-[#5A6577]">جارٍ التحميل...</div>
        ) : visits.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#5A6577]">لا توجد زيارات صفية مسجلة بعد.</div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F8FAFC] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036]">
                <tr>
                  <th className="py-2.5 px-3">التاريخ / الحصة</th>
                  <th className="py-2.5 px-3">القائم بالزيارة</th>
                  <th className="py-2.5 px-3">المعلم المُزار</th>
                  <th className="py-2.5 px-3">الفصل / المادة</th>
                  <th className="py-2.5 px-3">الحالة</th>
                  <th className="py-2.5 px-3 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {visitsPag.paginatedItems.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2.5 px-3 font-mono">{v.visit_date} • ح{v.period_number}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[10.5px] font-bold">
                        {v.observer_role_label}
                      </span>
                      <div className="text-[11px] text-[#5A6577] mt-0.5">{v.observer_name}</div>
                    </td>
                    <td className="py-2.5 px-3 font-semibold">{v.teacher_name}</td>
                    <td className="py-2.5 px-3">{v.classroom_name} {v.subject ? `• ${v.subject}` : ''}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1E3A5F] dark:text-[#93C5FD] text-[10.5px] font-bold">
                        {v.status_label}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        {v.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleComplete(v)}
                            className="px-2 py-1 rounded bg-[#1B5E4B] text-white text-[10.5px] font-bold cursor-pointer"
                          >
                            إتمام
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(v)}
                          className="p-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="حذف"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            page={visitsPag.page}
            totalPages={visitsPag.totalPages}
            totalItems={visitsPag.totalItems}
            perPage={visitsPag.perPage}
            onPageChange={visitsPag.setPage}
            className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036]"
          />
          </>
        )}
      </div>
    </div>
  );
}
