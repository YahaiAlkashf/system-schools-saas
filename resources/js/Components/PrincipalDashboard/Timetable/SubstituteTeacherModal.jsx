import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { SparklesIcon, UserPlusIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function SubstituteTeacherModal({
  isOpen,
  onClose,
  teacher,
  date,
  dayOfWeek,
  apiPrefix = '/principal/timetable',
  onAssigned,
}) {
  const periods = teacher?.periods || [];
  const [selectedPeriodIdx, setSelectedPeriodIdx] = useState(0);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigningId, setAssigningId] = useState(null);
  const [error, setError] = useState(null);

  const activePeriod = periods[selectedPeriodIdx] || periods[0] || null;

  const fetchAvailable = useCallback(async () => {
    if (!isOpen || !activePeriod || !teacher) return;
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get(`${apiPrefix}/available-teachers`, {
        params: {
          day_of_week: dayOfWeek,
          period_number: activePeriod.period_number,
          subject: activePeriod.subject || teacher.subject || '',
          exclude_teacher_id: teacher.teacher_user_id || teacher.id,
          waiting_date: date,
        },
      });
      setAvailable(data.available_teachers || []);
    } catch {
      setError('تعذر جلب قائمة المعلمين المتاحين.');
    } finally {
      setLoading(false);
    }
  }, [isOpen, activePeriod, teacher, apiPrefix, dayOfWeek, date]);

  useEffect(() => {
    setSelectedPeriodIdx(0);
  }, [teacher, isOpen]);

  useEffect(() => {
    fetchAvailable();
  }, [fetchAvailable]);

  if (!isOpen || !teacher) return null;

  const handleAssign = async (sub) => {
    if (!activePeriod) return;
    try {
      setAssigningId(sub.id);
      setError(null);
      const { data } = await axios.post(`${apiPrefix}/assign-substitute`, {
        waiting_date: date,
        day_of_week: dayOfWeek,
        period_number: activePeriod.period_number,
        classroom_id: activePeriod.classroom_id,
        absent_teacher_id: teacher.teacher_user_id || teacher.id,
        substitute_teacher_id: sub.id,
        subject: activePeriod.subject || teacher.subject || '',
        mark_absent: true,
      });
      onAssigned?.(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر إسناد المعلم البديل.');
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl w-full max-w-xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlusIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <div>
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                إضافة معلم بديل (انتظار) + تسجيل غياب تلقائي
              </h3>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                المعلم الأساسي: <strong>{teacher.name}</strong> • التاريخ: {date}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-[#8A94A6] hover:text-[#1A202C] cursor-pointer">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {periods.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#374151] dark:text-[#D1D5DB]">اختر الحصة المراد تغطيتها:</label>
              <div className="flex flex-wrap gap-1.5">
                {periods.map((p, idx) => (
                  <button
                    key={`${p.period_number}-${p.classroom_id}`}
                    type="button"
                    onClick={() => setSelectedPeriodIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      idx === selectedPeriodIdx
                        ? 'bg-[#1B5E4B] text-white'
                        : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1]'
                    }`}
                  >
                    الحصة {p.period_number} — {p.classroom_name || 'فصل'} ({p.subject || teacher.subject})
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              المعلمون المتاحون في هذه الحصة (مرتّبون حسب الأنسب والأقل نصاباً):
            </div>

            {loading ? (
              <div className="py-6 text-center text-xs text-[#5A6577]">جارٍ توليد قائمة المعلمين المتاحين...</div>
            ) : available.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#5A6577]">لا يوجد معلمون فارغون في هذه الحصة حالياً.</div>
            ) : (
              <div className="space-y-2">
                {available.map((sub) => (
                  <div
                    key={sub.id}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
                      sub.is_best_recommended
                        ? 'border-[#1B5E4B] bg-[#EEF5F2] dark:bg-[#1F332C]/50'
                        : 'border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">{sub.name}</span>
                        {sub.is_best_recommended && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1B5E4B] text-white text-[10px] font-bold">
                            <SparklesIcon className="w-3 h-3" />
                            الأفضل ترشيحاً
                          </span>
                        )}
                        {sub.same_subject && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">نفس التخصص</span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
                        التخصص: {sub.subject} • حصصه اليوم: {sub.daily_load} • حصص الانتظار السابقة: {sub.waiting_count}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={assigningId === sub.id}
                      onClick={() => handleAssign(sub)}
                      className="px-3 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {assigningId === sub.id ? 'جارٍ الإسناد...' : 'اختيار كبديل'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
