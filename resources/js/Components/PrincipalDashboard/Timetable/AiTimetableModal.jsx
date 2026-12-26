import { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const DAY_LABELS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

const QUICK_NOTES = [
  'وضع مواد الرياضيات والعلوم ولغتي في الحصص الأولى (1-3) قدر الإمكان.',
  'وضع التربية البدنية والفنية في الحصص الأخيرة من اليوم.',
  'عدم تكرار نفس المادة في يوم واحد لنفس الفصل.',
  'توزيع أنصبة المعلمين بشكل متوازن طوال أيام الأسبوع.',
];

export default function AiTimetableModal({
  open = false,
  stagePlans = [],
  classrooms = [],
  onClose,
  onApplied,
  onNotify,
}) {
  const [stagePlan, setStagePlan] = useState(stagePlans[2]?.value || stagePlans[0]?.value || 'middle');
  const [notes, setNotes] = useState('');
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [suggesting, setSuggesting] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [previewClassroomId, setPreviewClassroomId] = useState(null);

  const previewClassrooms = useMemo(() => {
    if (!proposal?.entries?.length) return [];
    const map = new Map();
    proposal.entries.forEach((e) => {
      if (!map.has(e.classroom_id)) {
        map.set(e.classroom_id, e.classroom_name || `فصل #${e.classroom_id}`);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [proposal]);

  const activePreviewClassId =
    previewClassroomId && previewClassrooms.some((c) => c.id === previewClassroomId)
      ? previewClassroomId
      : previewClassrooms[0]?.id || null;

  const previewGrid = useMemo(() => {
    if (!proposal?.entries?.length || !activePreviewClassId) return { maxPeriod: 7, cells: {} };
    const cells = {};
    let maxPeriod = 6;
    proposal.entries
      .filter((e) => e.classroom_id === activePreviewClassId)
      .forEach((e) => {
        if (e.period_number > maxPeriod) maxPeriod = e.period_number;
        cells[`${e.day_of_week}-${e.period_number}`] = e;
      });
    return { maxPeriod, cells };
  }, [proposal, activePreviewClassId]);

  if (!open) return null;

  const appendQuickNote = (text) => {
    setNotes((prev) => (prev.trim() ? `${prev.trim()}\n- ${text}` : `- ${text}`));
  };

  const handleSuggest = async (e) => {
    e.preventDefault();
    setSuggesting(true);
    setError(null);
    try {
      const { data } = await axios.post('/principal/timetable/ai-suggest', {
        stage_plan: stagePlan,
        notes: notes.trim(),
        replace_existing: replaceExisting,
      });
      setProposal(data.proposal);
      setPreviewClassroomId(data.proposal?.entries?.[0]?.classroom_id || null);
    } catch (err) {
      setError({
        message: err.response?.data?.message || 'تعذّر توليد اقتراح الجدول بالذكاء الاصطناعي.',
        code: err.response?.data?.error_code || null,
      });
    } finally {
      setSuggesting(false);
    }
  };

  const handleApply = async () => {
    if (!proposal?.entries?.length) return;
    setApplying(true);
    setError(null);
    try {
      const { data } = await axios.post('/principal/timetable/ai-apply', {
        entries: proposal.entries.map((e) => ({
          classroom_id: e.classroom_id,
          day_of_week: e.day_of_week,
          period_number: e.period_number,
          subject: e.subject,
          teacher_user_id: e.teacher_user_id || null,
        })),
        replace_existing: replaceExisting,
      });
      onApplied?.(data.data);
      onNotify?.('success', data.message || 'تم اعتماد الجدول المقترح بنجاح.');
      setProposal(null);
      onClose?.();
    } catch (err) {
      setError({
        message: err.response?.data?.message || 'تعذّر اعتماد الجدول المقترح.',
        code: null,
      });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 print:hidden"
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A]">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#1B5E4B] text-white flex items-center justify-center">
              <SparklesIcon className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                اقتراح وبناء الجدول المدرسي بالذكاء الاصطناعي
              </h2>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                اكتب ملاحظاتك وشروطك الخاصة وسيقترح الذكاء الاصطناعي جدولاً متكاملاً بدون تعارضات ({classrooms.length} فصل).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-[#252A30] text-[#5A6577] cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5 text-xs">
          {error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-rose-800 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
                <span>{error.message}</span>
              </div>
              {(error.code === 'quota_exceeded' || error.code === 'school_key_required') && (
                <Link
                  href="/principal/settings"
                  className="px-3 py-1 rounded-lg bg-[#1B5E4B] text-white text-[11px] font-bold"
                >
                  ربط مفتاح AI من الإعدادات
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSuggest} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1 text-[#1A202C] dark:text-[#ECEFF4]">
                  خطة المرحلة الدراسية *
                </label>
                <select
                  value={stagePlan}
                  onChange={(e) => setStagePlan(e.target.value)}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] px-3 py-2"
                >
                  {stagePlans.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label} ({p.subjects_count} مواد • {p.periods_per_day} حصص/يوم)
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] cursor-pointer self-end">
                <input
                  type="checkbox"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B]"
                />
                <div>
                  <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">استبدال الجدول الحالي بالكامل</div>
                  <div className="text-[10.5px] text-[#5A6577]">
                    إذا أُلغي، يملأ الذكاء الاصطناعي الحصص الفارغة فقط
                  </div>
                </div>
              </label>
            </div>

            <div>
              <label className="block font-bold mb-1 text-[#1A202C] dark:text-[#ECEFF4]">
                ملاحظاتك وشروطك لبناء الجدول (اختياري)
              </label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اكتب ملاحظاتك بحرية... مثال:&#10;- الأستاذ أحمد لا يُسند له الحصة الأولى يوم الأحد&#10;- الرياضيات والعلوم في الحصص الثلاث الأولى&#10;- تفريغ الأستاذ خالد يوم الخميس بعد الحصة الرابعة"
                className="w-full rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] p-3 text-xs leading-relaxed"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_NOTES.map((qn) => (
                  <button
                    key={qn}
                    type="button"
                    onClick={() => appendQuickNote(qn)}
                    className="px-2.5 py-1 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-[10.5px] font-semibold cursor-pointer"
                  >
                    + {qn}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="submit"
                disabled={suggesting || classrooms.length === 0}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white font-bold cursor-pointer disabled:opacity-50"
              >
                <SparklesIcon className={`w-4 h-4 ${suggesting ? 'animate-spin' : ''}`} />
                <span>
                  {suggesting
                    ? 'جاري تحليل الملاحظات وبناء الجدول بالذكاء الاصطناعي...'
                    : proposal
                      ? 'إعادة توليد اقتراح جديد'
                      : 'اقتراح الجدول بالذكاء الاصطناعي'}
                </span>
              </button>
            </div>
          </form>

          {/* AI Proposal Preview */}
          {proposal && (
            <div className="space-y-4 pt-4 border-t border-[#E2E6EC] dark:border-[#2B3036]">
              <div className="rounded-xl bg-[#EEF5F2]/80 dark:bg-[#1F332C]/50 border border-[#C6DED4] dark:border-[#2C4B40] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
                    <CheckCircleIcon className="w-5 h-5" />
                    <span>ملخص الجدول المقترح من الذكاء الاصطناعي</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#14171A] border border-[#C6DED4] text-[#1B5E4B]">
                      {proposal.stats?.proposed_count || 0} حصة
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#14171A] border border-[#C6DED4] text-emerald-700">
                      0 تعارضات
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#14171A] border border-[#C6DED4] text-sky-700">
                      {proposal.key_source === 'school' ? 'مفتاح المدرسة' : 'حصة الباقة'}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#1A202C] dark:text-[#ECEFF4] leading-relaxed">
                  {proposal.summary}
                </p>

                {proposal.applied_notes?.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-[#374151] dark:text-[#CBD5E1]">
                    {proposal.applied_notes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Per-Classroom Preview Table */}
              {previewClassrooms.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                      معاينة الجدول المقترح حسب الفصل:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {previewClassrooms.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setPreviewClassroomId(c.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            activePreviewClassId === c.id
                              ? 'bg-[#1B5E4B] text-white'
                              : 'bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1]'
                          }`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-[#E2E6EC] dark:border-[#2B3036]">
                    <table className="w-full text-center border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-[#F7F9FB] dark:bg-[#14171A] text-[#4A5568] dark:text-[#CBD5E1]">
                          <th className="border-b border-l border-[#E2E6EC] dark:border-[#2B3036] px-2.5 py-2 font-bold">
                            اليوم
                          </th>
                          {Array.from({ length: previewGrid.maxPeriod }, (_, i) => i + 1).map((p) => (
                            <th
                              key={p}
                              className="border-b border-l border-[#E2E6EC] dark:border-[#2B3036] px-2 py-2 font-bold"
                            >
                              الحصة {p}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {DAY_LABELS.map((dayName, dayIdx) => (
                          <tr key={dayIdx} className="border-b last:border-b-0 border-[#E2E6EC] dark:border-[#2B3036]">
                            <td className="border-l border-[#E2E6EC] dark:border-[#2B3036] px-2.5 py-2 font-bold bg-[#FAFBFC] dark:bg-[#14171A]">
                              {dayName}
                            </td>
                            {Array.from({ length: previewGrid.maxPeriod }, (_, i) => i + 1).map((p) => {
                              const cell = previewGrid.cells[`${dayIdx}-${p}`];
                              return (
                                <td
                                  key={p}
                                  className="border-l border-[#E2E6EC] dark:border-[#2B3036] px-2 py-1.5 align-top"
                                >
                                  {cell ? (
                                    <div>
                                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                                        {cell.subject}
                                      </div>
                                      {cell.teacher_name && (
                                        <div className="text-[10px] text-[#5A6577] dark:text-[#9AA3AF] truncate max-w-[100px] mx-auto">
                                          {cell.teacher_name}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-slate-300">—</span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F9FB] dark:bg-[#14171A]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs font-bold cursor-pointer"
          >
            إغلاق
          </button>

          {proposal && (
            <button
              type="button"
              disabled={applying}
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              <CheckCircleIcon className="w-4 h-4" />
              <span>{applying ? 'جاري اعتماد الجدول...' : 'اعتماد وتطبيق الجدول المقترح'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
