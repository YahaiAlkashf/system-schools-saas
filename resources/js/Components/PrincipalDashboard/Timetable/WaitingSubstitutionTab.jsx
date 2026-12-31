import { useState, useEffect } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import axios from 'axios';
import { usePage } from '@inertiajs/react';
import {
  AdjustmentsHorizontalIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PrinterIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { PERIOD_LABELS, WEEK_DAYS } from './timetableConstants';
import AvailableTeachersGeneratorCard from './AvailableTeachersGeneratorCard';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const DEFAULT_CRITERIA = {
  prefer_same_subject: true,
  enforce_weekly_cap: true,
  max_weekly_waitings: 5,
  sort_by: 'fair_rotation',
};

export default function WaitingSubstitutionTab({
  teachers,
  classrooms = [],
  waitings,
  waitingDate,
  schoolName,
  onDateChange,
  onDataUpdated,
  apiBase = '/principal/timetable',
}) {
  const { auth } = usePage().props;
  const branding = auth?.branding || {};
  const stampSrc = branding.stamp_data_uri || branding.stamp_url || null;

  const [absentTeacherId, setAbsentTeacherId] = useState('');
  const [criteria, setCriteria] = useState(DEFAULT_CRITERIA);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [selectedSubs, setSelectedSubs] = useState({});
  const [notesMap, setNotesMap] = useState({});
  const [assigningKey, setAssigningKey] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const waitingsPag = usePagination(waitings, 10);

  const isDefaultCriteria =
    criteria.prefer_same_subject === DEFAULT_CRITERIA.prefer_same_subject &&
    criteria.enforce_weekly_cap === DEFAULT_CRITERIA.enforce_weekly_cap &&
    Number(criteria.max_weekly_waitings) === DEFAULT_CRITERIA.max_weekly_waitings &&
    criteria.sort_by === DEFAULT_CRITERIA.sort_by;

  const fetchSuggestions = async (teacherId, dateStr, activeCriteria = criteria) => {
    if (!teacherId || !dateStr) {
      setSuggestions(null);
      return;
    }

    setLoadingSuggestions(true);
    setFeedback(null);
    try {
      const { data } = await axios.get(`${apiBase}/waiting/suggestions`, {
        params: {
          absent_teacher_id: teacherId,
          waiting_date: dateStr,
          prefer_same_subject: activeCriteria.prefer_same_subject ? 1 : 0,
          enforce_weekly_cap: activeCriteria.enforce_weekly_cap ? 1 : 0,
          max_weekly_waitings: Number(activeCriteria.max_weekly_waitings || 5),
          sort_by: activeCriteria.sort_by,
        },
      });
      setSuggestions(data);
      const defaults = {};
      (data.slots || []).forEach((s) => {
        const key = `${s.classroom_id}:${s.period_number}`;
        if (s.assigned_substitute_id) {
          defaults[key] = String(s.assigned_substitute_id);
        } else if (s.available_teachers?.length) {
          defaults[key] = String(s.available_teachers[0].id);
        }
      });
      setSelectedSubs(defaults);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'تعذر جلب اقتراحات الانتظار.',
      });
    } finally {
      setLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    if (absentTeacherId && waitingDate) {
      fetchSuggestions(absentTeacherId, waitingDate, criteria);
    } else {
      setSuggestions(null);
    }
  }, [
    absentTeacherId,
    waitingDate,
    criteria.prefer_same_subject,
    criteria.enforce_weekly_cap,
    criteria.max_weekly_waitings,
    criteria.sort_by,
  ]);

  const handleAssign = async (slot) => {
    const key = `${slot.classroom_id}:${slot.period_number}`;
    const subId = selectedSubs[key];
    if (!subId) {
      setFeedback({ type: 'error', text: 'يرجى اختيار المعلم البديل أولاً.' });
      return;
    }

    setAssigningKey(key);
    setFeedback(null);
    try {
      const { data } = await axios.post(`${apiBase}/waiting`, {
        waiting_date: waitingDate,
        day_of_week: suggestions.day_of_week,
        period_number: slot.period_number,
        classroom_id: slot.classroom_id,
        absent_teacher_id: Number(absentTeacherId),
        substitute_teacher_id: Number(subId),
        subject: slot.subject,
        notes: notesMap[key] || null,
        enforce_weekly_cap: criteria.enforce_weekly_cap,
        max_weekly_waitings: Number(criteria.max_weekly_waitings || 5),
      });
      onDataUpdated(data.data);
      setFeedback({ type: 'success', text: data.message });
      await fetchSuggestions(absentTeacherId, waitingDate);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'تعذر إسناد حصة الانتظار.',
      });
    } finally {
      setAssigningKey(null);
    }
  };

  const handleDeleteWaiting = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من إلغاء إسناد حصة الانتظار هذه؟'))) return;
    setFeedback(null);
    try {
      const { data } = await axios.delete(`${apiBase}/waiting/${id}`);
      onDataUpdated(data.data);
      setFeedback({ type: 'success', text: data.message });
      if (absentTeacherId) {
        await fetchSuggestions(absentTeacherId, waitingDate);
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'تعذر إلغاء حصة الانتظار.',
      });
    }
  };

  const dayLabel =
    suggestions && !suggestions.is_weekend
      ? WEEK_DAYS.find((d) => d.key === suggestions.day_of_week)?.label || ''
      : '';

  return (
    <div className="space-y-5">
      <AvailableTeachersGeneratorCard
        teachers={teachers}
        classrooms={classrooms}
        waitingDate={waitingDate}
        apiPrefix={apiBase}
        onAssigned={(res) => {
          if (res?.data) {
            onDataUpdated?.(res.data);
          }
        }}
      />
      {/* Smart Assignment Control Panel */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div className="flex items-center gap-2">
            <SparklesIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <div>
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                توزيع حصص الانتظار الذكي (بناءً على الفراغ والعدالة الشهرية)
              </h3>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                اختر التاريخ والمعلم الغائب ليقوم النظام بفرز المعلمين الفارغين في كل حصة مرتبين من الأقل انتظاراً وأخف عبئاً.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              تاريخ الانتظار
            </label>
            <input
              type="date"
              value={waitingDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              المعلم الغائب / المستأذن
            </label>
            <select
              value={absentTeacherId}
              onChange={(e) => setAbsentTeacherId(e.target.value)}
              className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
            >
              <option value="">— اختر المعلم الغائب —</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.subject ? `(${t.subject})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Ranking & Fairness Criteria Controls + Default Preset Button */}
        <div className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              <AdjustmentsHorizontalIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
              <span>خيارات ومعايير اختيار أفضل بديل</span>
            </div>

            <button
              type="button"
              onClick={() => setCriteria(DEFAULT_CRITERIA)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                isDefaultCriteria
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-white dark:bg-[#1C2024] border border-[#C6DED4] dark:border-[#2C4B40] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#EEF5F2]'
              }`}
            >
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>{isDefaultCriteria ? 'الوضع الافتراضي مفعل ✓' : 'تفعيل الافتراضي'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center text-xs">
            <label className="md:col-span-4 inline-flex items-center gap-2 p-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] cursor-pointer">
              <input
                type="checkbox"
                checked={criteria.prefer_same_subject}
                onChange={(e) =>
                  setCriteria((prev) => ({ ...prev, prefer_same_subject: e.target.checked }))
                }
                className="rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]"
              />
              <span className="font-semibold text-[11.5px]">أولوية نفس التخصص / المادة</span>
            </label>

            <div className="md:col-span-4 flex items-center justify-between gap-2 p-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={criteria.enforce_weekly_cap}
                  onChange={(e) =>
                    setCriteria((prev) => ({ ...prev, enforce_weekly_cap: e.target.checked }))
                  }
                  className="rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]"
                />
                <span className="font-semibold text-[11.5px]">حد أسبوعي للانتظار</span>
              </label>
              <div className="inline-flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  max={25}
                  disabled={!criteria.enforce_weekly_cap}
                  value={criteria.max_weekly_waitings}
                  onChange={(e) =>
                    setCriteria((prev) => ({
                      ...prev,
                      max_weekly_waitings: Math.max(1, Math.min(25, Number(e.target.value || 5))),
                    }))
                  }
                  className="w-14 px-1.5 py-0.5 rounded border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F8FA] dark:bg-[#14171A] text-center font-mono text-xs disabled:opacity-40"
                />
                <span className="text-[10.5px] text-[#5A6577]">/أسبوع</span>
              </div>
            </div>

            <div className="md:col-span-4">
              <select
                value={criteria.sort_by}
                onChange={(e) => setCriteria((prev) => ({ ...prev, sort_by: e.target.value }))}
                className="w-full py-2 px-2.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[11.5px] font-semibold"
              >
                <option value="fair_rotation">الترتيب: الأقل انتظاراً شهرياً (افتراضي)</option>
                <option value="weekly_waitings">الترتيب: الأقل انتظاراً أسبوعياً</option>
                <option value="daily_load">الترتيب: الأقل حصصاً في نفس اليوم</option>
                <option value="weekly_load">الترتيب: الأقل نصاباً أسبوعياً</option>
              </select>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-2.5 rounded-md text-xs font-semibold border ${
              feedback.type === 'success'
                ? 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#B7DFCF] text-[#1B5E4B] dark:text-[#7AC7AE]'
                : 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {loadingSuggestions && (
          <div className="py-6 text-center text-xs text-[#5A6577]">جاري تحليل الجدول والبحث عن المعلمين المتاحين...</div>
        )}

        {!loadingSuggestions && suggestions?.is_weekend && (
          <div className="p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
            <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
            <span>{suggestions.message}</span>
          </div>
        )}

        {!loadingSuggestions && suggestions && !suggestions.is_weekend && (
          <div className="space-y-2.5">
            {suggestions.slots.length === 0 ? (
              <div className="p-4 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] text-center text-xs text-[#5A6577]">
                لا توجد حصص مجدولة لهذا المعلم يوم {dayLabel}.
              </div>
            ) : (
              suggestions.slots.map((slot) => {
                const key = `${slot.classroom_id}:${slot.period_number}`;
                const isAssigned = Boolean(slot.assigned_waiting_id);
                return (
                  <div
                    key={key}
                    className={`p-3 rounded-lg border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                      isAssigned
                        ? 'bg-[#EEF5F2]/60 dark:bg-[#1F332C]/40 border-[#B7DFCF] dark:border-[#2D6A56]'
                        : 'bg-[#F8FAFC] dark:bg-[#14171A] border-[#E2E6EC] dark:border-[#2B3036]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-[200px]">
                      <div className="px-2.5 py-1.5 rounded-md bg-[#1F3A5F] text-white text-center shrink-0">
                        <div className="text-[10px] opacity-80">الحصة</div>
                        <div className="text-xs font-extrabold">
                          {PERIOD_LABELS[slot.period_number] || slot.period_number}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                          {slot.classroom_name} — {slot.subject}
                        </div>
                        <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                          يوم {dayLabel} • متاح ({slot.available_teachers.length}) معلم
                          {slot.excluded_by_cap_count > 0 && (
                            <span className="text-amber-600 dark:text-amber-400 ms-1">
                              (استُبعد {slot.excluded_by_cap_count} لبلوغهم الحد الأسبوعي)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 flex-1 lg:justify-end">
                      {isAssigned ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1B5E4B] text-white text-[11px] font-bold">
                          <CheckCircleIcon className="w-4 h-4" />
                          <span>تم إسنادها مسبقاً</span>
                        </span>
                      ) : (
                        <>
                          <select
                            value={selectedSubs[key] || ''}
                            onChange={(e) => setSelectedSubs((prev) => ({ ...prev, [key]: e.target.value }))}
                            className="min-w-[240px] flex-1 lg:flex-initial py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs"
                          >
                            <option value="">— اختر البديل المقترح —</option>
                            {slot.available_teachers.map((t, idx) => (
                              <option key={t.id} value={t.id}>
                                {idx === 0 ? '★ ' : ''}
                                {t.same_subject ? '[نفس التخصص] ' : ''}
                                {t.name}
                                {t.subject ? ` (${t.subject})` : ''} — الأسبوع: {t.weekly_waitings}/{criteria.max_weekly_waitings} | الشهر: {t.monthly_waitings} | اليوم: {t.daily_load}
                              </option>
                            ))}
                          </select>

                          <input
                            type="text"
                            value={notesMap[key] || ''}
                            onChange={(e) => setNotesMap((prev) => ({ ...prev, [key]: e.target.value }))}
                            placeholder="ملاحظة (اختياري)"
                            className="w-36 px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs"
                          />

                          <button
                            type="button"
                            disabled={assigningKey === key || !selectedSubs[key]}
                            onClick={() => handleAssign(slot)}
                            className="px-3.5 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                          >
                            {assigningKey === key ? 'جاري الإسناد...' : 'إسناد الانتظار'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Printable Official Daily Waiting Sheet */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-[#1F3A5F] text-white flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-extrabold">كشف توزيع حصص الانتظار اليومي</div>
            <div className="text-[11px] text-white/85">
              {schoolName} • التاريخ: {waitingDate}
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة كشف الانتظار</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs border-collapse">
            <thead>
              <tr className="bg-[#EEF2F7] dark:bg-[#14171A] text-[#1F3A5F] dark:text-[#93C5FD] font-bold">
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">الحصة</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">الفصل</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">المادة</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">المعلم الغائب</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">المعلم البديل (المنتظر)</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">ملاحظات</th>
                <th className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] w-28 text-center">توقيع البديل</th>
                <th className="no-print py-2.5 px-2 border border-[#CBD5E1] dark:border-[#2B3036] w-14 text-center">إلغاء</th>
              </tr>
            </thead>
            <tbody>
              {waitings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#7A869A] border border-[#CBD5E1] dark:border-[#2B3036]">
                    لا توجد حصص انتظار مسندة لهذا التاريخ ({waitingDate}).
                  </td>
                </tr>
              ) : (
                waitingsPag.paginatedItems.map((w) => (
                  <tr key={w.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] font-bold">
                      الحصة {PERIOD_LABELS[w.period_number] || w.period_number}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] font-semibold">
                      {w.classroom_name}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]">
                      {w.subject || '—'}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] text-[#B91C1C] dark:text-[#FCA5A5]">
                      {w.absent_teacher_name}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                      {w.substitute_teacher_name}
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036] text-[#5A6577]">
                      <ContentModalButton
                        label="عرض الملاحظات"
                        title="ملاحظات حصة الانتظار"
                        subtitle={`الحصة ${PERIOD_LABELS[w.period_number] || w.period_number} • ${w.classroom_name}`}
                        content={w.notes}
                        metadata={[
                          { label: 'التاريخ', value: waitingDate },
                          { label: 'المادة', value: w.subject },
                          { label: 'المعلم الغائب', value: w.absent_teacher_name },
                          { label: 'المعلم البديل', value: w.substitute_teacher_name },
                        ]}
                      />
                    </td>
                    <td className="py-2.5 px-3 border border-[#CBD5E1] dark:border-[#2B3036]" />
                    <td className="no-print py-2.5 px-2 border border-[#CBD5E1] dark:border-[#2B3036] text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteWaiting(w.id)}
                        title="إلغاء حصة الانتظار"
                        className="p-1 text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 rounded cursor-pointer"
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
        <TablePagination
          page={waitingsPag.page}
          totalPages={waitingsPag.totalPages}
          totalItems={waitingsPag.totalItems}
          perPage={waitingsPag.perPage}
          onPageChange={waitingsPag.setPage}
          className="no-print"
        />

        {/* Official Stamp & Principal Signature Footer */}
        <div className="p-4 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between gap-4">
          <div className="text-center min-w-[140px]">
            <div className="text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">الختم الرسمي</div>
            {stampSrc ? (
              <img
                src={stampSrc}
                alt="الختم الرسمي"
                className="h-16 mx-auto object-contain"
              />
            ) : (
              <div className="h-12" />
            )}
          </div>

          <div className="text-center min-w-[160px]">
            <div className="text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
              اعتماد مدير المدرسة
            </div>
            {branding.signature_data ? (
              <img
                src={branding.signature_data}
                alt="توقيع مدير المدرسة"
                className="h-14 mx-auto object-contain"
              />
            ) : (
              <div className="h-12" />
            )}
            <div className="text-[11px] font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
              {auth?.user?.name || ''}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
