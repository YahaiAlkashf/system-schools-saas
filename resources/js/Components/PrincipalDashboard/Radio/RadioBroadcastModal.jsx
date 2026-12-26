import { useState } from 'react';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function RadioBroadcastModal({
  open,
  mode = 'broadcast', // 'broadcast' | 'edit' | 'template'
  form,
  setForm,
  categories = [],
  saving = false,
  onSubmit,
  onClose,
}) {
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiMessage, setAiMessage] = useState('');

  if (!open) return null;

  const isTemplate = mode === 'template';
  const isEdit = mode === 'edit';

  const handleAiGenerate = async () => {
    setGeneratingAi(true);
    setAiError(null);
    setAiMessage('');
    try {
      const { data } = await axios.post('/principal/radio/ai-generate', {
        title: form.title || '',
        theme_category: form.theme_category || categories[0]?.value || 'islamic_values',
        description: form.description || '',
      });
      const gen = data.generated || {};
      setForm((prev) => ({
        ...prev,
        title: gen.title || prev.title,
        description: gen.description || prev.description,
        segments: Array.isArray(gen.segments) && gen.segments.length > 0 ? gen.segments : prev.segments,
      }));
      setAiMessage(data.message || 'تم توليد فقرات الإذاعة المدرسية بالذكاء الاصطناعي بنجاح.');
    } catch (err) {
      setAiError({
        message: err.response?.data?.message || 'تعذّر توليد الإذاعة بالذكاء الاصطناعي.',
        code: err.response?.data?.error_code || null,
      });
    } finally {
      setGeneratingAi(false);
    }
  };

  const updateSegment = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      segments: prev.segments.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const addSegmentRow = () => {
    setForm((prev) => ({
      ...prev,
      segments: [...prev.segments, { title: 'فقرة إضافية', content: '', student_name: '', duration_min: 2 }],
    }));
  };

  const removeSegmentRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      segments: prev.segments.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 print:hidden">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
        {/* Fixed Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            {isTemplate
              ? 'إضافة إذاعة جديدة إلى مكتبة الإذاعات الجاهزة'
              : isEdit
                ? 'تعديل الإذاعة المدرسية'
                : 'إعداد وجدولة إذاعة مدرسية'}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-md hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] cursor-pointer">
            <XMarkIcon className="w-5 h-5 text-[#5A6577]" />
          </button>
        </div>

        {/* Scrollable Body + Fixed Footer */}
        <form onSubmit={onSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">عنوان الإذاعة *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="مثال: أهمية القراءة والاطلاع في بناء الشخصية"
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">وصف الإذاعة وأهدافها / تفاصيل للذكاء الاصطناعي</label>
                <textarea
                  rows={2}
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="اكتب وصفاً مختصراً للإذاعة أو المحاور التي تريد التركيز عليها ليقوم الذكاء الاصطناعي بتوليد الفقرات بناءً عليها..."
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                />
              </div>

              {/* AI Radio Generator Bar */}
              <div className="sm:col-span-2 rounded-xl border border-[#C6DED4] dark:border-[#2C4B40] bg-[#EEF5F2]/70 dark:bg-[#1F332C]/40 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                    أدخل العنوان أو الوصف والتصنيف ثم اضغط لتوليد جميع فقرات الإذاعة تلقائياً بالذكاء الاصطناعي:
                  </div>
                  <button
                    type="button"
                    disabled={generatingAi}
                    onClick={handleAiGenerate}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-l from-[#1B5E4B] to-emerald-600 text-white text-xs font-bold hover:opacity-95 cursor-pointer disabled:opacity-50"
                  >
                    <SparklesIcon className={`w-4 h-4 ${generatingAi ? 'animate-spin' : ''}`} />
                    <span>{generatingAi ? 'جاري توليد الإذاعة...' : 'توليد الإذاعة بالذكاء الاصطناعي'}</span>
                  </button>
                </div>

                {aiMessage && (
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    ✓ {aiMessage}
                  </div>
                )}

                {aiError && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                    <span>{aiError.message}</span>
                    {(aiError.code === 'quota_exceeded' || aiError.code === 'school_key_required') && (
                      <Link
                        href="/principal/settings"
                        className="px-2.5 py-1 rounded bg-[#1B5E4B] text-white text-[10.5px] font-bold"
                      >
                        ربط مفتاح AI من الإعدادات
                      </Link>
                    )}
                  </div>
                )}
              </div>

              <div className={isTemplate ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-semibold mb-1">التصنيف *</label>
                <select
                  value={form.theme_category}
                  onChange={(e) => setForm({ ...form, theme_category: e.target.value })}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                >
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              {!isTemplate && (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1">تاريخ التقديم</label>
                    <input
                      type="date"
                      value={form.broadcast_date}
                      onChange={(e) => setForm({ ...form, broadcast_date: e.target.value })}
                      className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">الفصل المنفّذ</label>
                    <input
                      type="text"
                      value={form.classroom_name}
                      onChange={(e) => setForm({ ...form, classroom_name: e.target.value })}
                      placeholder="مثال: ثالث ثانوي - أ"
                      className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">المعلم المشرف</label>
                    <input
                      type="text"
                      value={form.supervisor_name}
                      onChange={(e) => setForm({ ...form, supervisor_name: e.target.value })}
                      className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                  {isTemplate ? 'فقرات الإذاعة الجاهزة' : 'فقرات الإذاعة وتوزيع الطلاب'}
                </span>
                <button
                  type="button"
                  onClick={addSegmentRow}
                  className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
                >
                  + إضافة فقرة
                </button>
              </div>

              {form.segments.map((seg, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] p-3 space-y-2 bg-[#FAFBFC] dark:bg-[#14171A]"
                >
                  <div className={`grid grid-cols-1 ${isTemplate ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-2`}>
                    <input
                      type="text"
                      required
                      value={seg.title}
                      onChange={(e) => updateSegment(idx, 'title', e.target.value)}
                      placeholder="اسم الفقرة"
                      className="rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5 font-semibold"
                    />
                    {!isTemplate && (
                      <input
                        type="text"
                        value={seg.student_name || ''}
                        onChange={(e) => updateSegment(idx, 'student_name', e.target.value)}
                        placeholder="اسم الطالب المقدم"
                        className="rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                      />
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={seg.duration_min || 2}
                        onChange={(e) => updateSegment(idx, 'duration_min', Number(e.target.value || 1))}
                        className="w-20 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2 py-1.5 font-mono"
                      />
                      <span className="text-[11px] text-[#5A6577]">دقيقة</span>
                      {form.segments.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSegmentRow(idx)}
                          className="mr-auto text-rose-600 hover:underline text-[11px] cursor-pointer"
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={seg.content}
                    onChange={(e) => updateSegment(idx, 'content', e.target.value)}
                    placeholder="نص الفقرة الكامل..."
                    className="w-full rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Fixed Footer */}
          <div className="shrink-0 flex justify-end gap-2 px-5 py-3.5 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024]">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer">
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving
                ? 'جاري الحفظ...'
                : isTemplate
                  ? 'حفظ في المكتبة الجاهزة'
                  : isEdit
                    ? 'حفظ التعديلات'
                    : 'حفظ وجدولة الإذاعة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
