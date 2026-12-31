import { useState } from 'react';
import axios from 'axios';
import { SparklesIcon, UserGroupIcon } from '@heroicons/react/24/outline';

const DAYS = [
  { value: 0, label: 'الأحد' },
  { value: 1, label: 'الاثنين' },
  { value: 2, label: 'الثلاثاء' },
  { value: 3, label: 'الأربعاء' },
  { value: 4, label: 'الخميس' },
];

export default function AvailableTeachersGeneratorCard({
  teachers = [],
  classrooms = [],
  waitingDate,
  apiPrefix = '/principal/timetable',
  onAssigned,
}) {
  const [dayOfWeek, setDayOfWeek] = useState(0);
  const [periodNumber, setPeriodNumber] = useState(1);
  const [absentTeacherId, setAbsentTeacherId] = useState(teachers[0]?.id || '');
  const [classroomId, setClassroomId] = useState(classrooms[0]?.id || '');
  const [subject, setSubject] = useState('');
  const [available, setAvailable] = useState([]);
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [assigningId, setAssigningId] = useState(null);
  const [msg, setMsg] = useState(null);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setMsg(null);
      const { data } = await axios.get(`${apiPrefix}/available-teachers`, {
        params: {
          day_of_week: dayOfWeek,
          period_number: periodNumber,
          subject: subject.trim(),
          exclude_teacher_id: absentTeacherId || undefined,
          waiting_date: waitingDate,
        },
      });
      setAvailable(data.available_teachers || []);
      setGenerated(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (sub) => {
    if (!absentTeacherId || !classroomId) {
      setMsg('يرجى تحديد المعلم الغائب والفصل أولاً لإسناد الانتظار.');
      return;
    }
    try {
      setAssigningId(sub.id);
      const { data } = await axios.post(`${apiPrefix}/assign-substitute`, {
        waiting_date: waitingDate || new Date().toISOString().slice(0, 10),
        day_of_week: dayOfWeek,
        period_number: periodNumber,
        classroom_id: Number(classroomId),
        absent_teacher_id: Number(absentTeacherId),
        substitute_teacher_id: sub.id,
        subject: subject.trim() || sub.subject,
        mark_absent: true,
      });
      setMsg(data.message);
      onAssigned?.(data);
    } catch (err) {
      setMsg(err.response?.data?.message || 'تعذر إسناد الانتظار.');
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 mb-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UserGroupIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          <div>
            <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              توليد أسماء المعلمين المتاحين (الفارغين) وإسناد الانتظار بضغطة واحدة
            </h3>
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              يتم ترتيب المعلمين تلقائياً حسب التخصص والأقل نصاباً والأقل حصص انتظار مع ترشيح الأنسب.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={handleGenerate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          <SparklesIcon className="w-4 h-4" />
          <span>{loading ? 'جارٍ التوليد...' : 'توليد أسماء المعلمين المتاحين'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <select value={dayOfWeek} onChange={(e) => setDayOfWeek(Number(e.target.value))} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs">
          {DAYS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
        <select value={periodNumber} onChange={(e) => setPeriodNumber(Number(e.target.value))} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs">
          {[1, 2, 3, 4, 5, 6, 7].map((p) => <option key={p} value={p}>الحصة {p}</option>)}
        </select>
        <select value={absentTeacherId} onChange={(e) => setAbsentTeacherId(e.target.value)} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs">
          <option value="">المعلم الغائب...</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select value={classroomId} onChange={(e) => setClassroomId(e.target.value)} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs">
          <option value="">الفصل...</option>
          {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="المادة (اختياري)..." className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-2.5 py-2 text-xs" />
      </div>

      {msg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      {generated && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          {available.length === 0 ? (
            <div className="col-span-full text-center py-4 text-xs text-[#5A6577]">لا يوجد معلمون متاحون في هذه الحصة.</div>
          ) : (
            available.map((sub) => (
              <div
                key={sub.id}
                className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                  sub.is_best_recommended
                    ? 'border-[#1B5E4B] bg-[#EEF5F2] dark:bg-[#1F332C]/50'
                    : 'border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold truncate">{sub.name}</span>
                    {sub.is_best_recommended && (
                      <span className="px-1.5 py-0.5 rounded bg-[#1B5E4B] text-white text-[9.5px] font-bold">الأنسب</span>
                    )}
                  </div>
                  <div className="text-[10.5px] text-[#5A6577]">
                    {sub.subject} • اليوم: {sub.daily_load} • انتظار: {sub.waiting_count}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={assigningId === sub.id}
                  onClick={() => handleAssign(sub)}
                  className="px-2.5 py-1.5 rounded-md bg-[#1B5E4B] hover:bg-[#144839] text-white text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {assigningId === sub.id ? '...' : 'إسناد'}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
