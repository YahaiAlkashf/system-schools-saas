import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import {
  ClipboardDocumentIcon,
  CpuChipIcon,
  PrinterIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

export default function AiAssistantWorkspace({
  schoolName = '',
  geminiConfigured = false,
  geminiModel = 'gemini-2.5-flash',
  tools = [],
}) {
  const [quota, setQuota] = useState({
    usage_month: '',
    used: 0,
    limit: 100,
    is_unlimited: false,
    remaining: 100,
    exceeded: false,
    tokens_this_month: 0,
    plan_source: '',
  });
  const [generations, setGenerations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    tool_type: tools[0]?.value || 'school_radio',
    title: '',
    details: '',
  });

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 5000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/ai-assistant/data');
      setQuota(data.quota || {});
      setGenerations(data.generations || []);
    } catch {
      showToast('تعذّر تحميل بيانات مساعد الذكاء الاصطناعي.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const { data } = await axios.post('/principal/ai-assistant/generate', form);
      showToast(data.message || 'تم التوليد بنجاح.');
      setSelected(data.generation);
      setQuota(data.quota || quota);
      setForm((prev) => ({ ...prev, title: '', details: '' }));
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذّر توليد المحتوى.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم نسخ النص إلى الحافظة.');
    } catch {
      showToast('تعذّر النسخ.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDialog('حذف هذا التوليد من السجل؟'))) return;
    try {
      await axios.delete(`/principal/ai-assistant/${id}`);
      if (selected?.id === id) setSelected(null);
      fetchData();
    } catch {
      showToast('تعذّر الحذف.', 'error');
    }
  };

  const pct = quota.is_unlimited || !quota.limit ? 0 : Math.min(100, Math.round((quota.used / quota.limit) * 100));
  const blockedByQuota = Boolean(quota.exceeded) && !Boolean(quota.can_continue_with_school_key);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            مساعد الذكاء الاصطناعي المدرسي (Gemini AI)
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — توليد الإذاعة المدرسية، خطط الفاقد التعليمي، توصيات الزيارات الإشرافية، التقارير الرسمية، وأسئلة الاختبارات.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              geminiConfigured
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
            }`}
          >
            {geminiConfigured ? `Gemini API: ${geminiModel}` : 'وضع القوالب الذكية (أضف GEMINI_API_KEY في .env)'}
          </span>
        </div>
      </div>

      {/* Live Monthly Quota Bar */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-2.5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            <CpuChipIcon className="w-5 h-5 text-[#1B5E4B]" />
            <span>حصة الاستخدام الشهري ({quota.usage_month}) — {quota.plan_source}</span>
          </div>
          <div className="font-mono font-bold tabular-nums">
            {quota.is_unlimited
              ? `${quota.used} طلب (غير محدود)`
              : `${quota.used} / ${quota.limit} طلب (المتبقي: ${quota.remaining})`}
          </div>
        </div>
        {!quota.is_unlimited && (
          <div className="w-full h-2.5 rounded-full bg-[#E2E6EC] dark:bg-[#2B3036] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${quota.exceeded ? 'bg-rose-600' : pct >= 80 ? 'bg-amber-500' : 'bg-[#1B5E4B]'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          {quota.can_continue_with_school_key ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold">
              التحويل التلقائي مفعل — يعمل الآن على مفتاح المدرسة ({quota.school_ai_provider}: {quota.school_ai_model})
            </span>
          ) : quota.has_school_ai_key ? (
            <span className="text-[#5A6577] dark:text-[#9AA3AF]">
              مفتاح المدرسة الخاص مرتبط ({quota.school_ai_provider}) وسيعمل تلقائياً عند انتهاء حصة الباقة.
            </span>
          ) : (
            <span className="text-[#5A6577] dark:text-[#9AA3AF]">
              يمكنك ربط مفتاح AI خاص بمدرستك (Gemini / ChatGPT / Claude) للاستمرار بعد انتهاء حصة الباقة.
            </span>
          )}
          <Link
            href="/principal/settings"
            className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline"
          >
            إعدادات مفتاح AI الخاص ←
          </Link>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* Generator + Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={handleGenerate} className="lg:col-span-5 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 print:hidden">
          <h2 className="text-sm font-bold text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center gap-1.5">
            <SparklesIcon className="w-4 h-4" />
            <span>توليد محتوى مدرسي ذكي</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold mb-1">اختر الأداة *</label>
            <select
              value={form.tool_type}
              onChange={(e) => setForm({ ...form, tool_type: e.target.value })}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            >
              {tools.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">العنوان / الموضوع *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="مثال: إذاعة عن الانضباط المدرسي / خطة فاقد للرياضيات"
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">التفاصيل والمعطيات *</label>
            <textarea
              rows={5}
              required
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              placeholder="اذكر الصف، المادة، الفئة المستهدفة، أو الملاحظات التي تريد بناء التقرير عليها..."
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            />
          </div>

          <button
            type="submit"
            disabled={generating || blockedByQuota}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>
              {generating
                ? 'جاري التوليد...'
                : blockedByQuota
                  ? 'بلغت الحد الشهري — اربط مفتاحك من الإعدادات'
                  : quota.can_continue_with_school_key
                    ? `توليد بمفتاح المدرسة (${quota.school_ai_provider || 'AI'})`
                    : 'توليد المحتوى الآن'}
            </span>
          </button>
        </form>

        {/* Output Preview */}
        <div className="lg:col-span-7 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 flex flex-col justify-between gap-4">
          {!selected ? (
            <div className="py-16 text-center text-xs text-[#5A6577]">
              ولّد محتوى جديداً أو اختر من سجل التوليدات السابقة لعرضه ونسخه وطباعته.
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <span className="text-[11px] font-bold text-[#1B5E4B]">{selected.tool_label}</span>
                    <h3 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">{selected.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 print:hidden">
                    <button type="button" onClick={() => handleCopy(selected.output_text)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold">
                      <ClipboardDocumentIcon className="w-4 h-4 text-[#1B5E4B]" />
                      <span>نسخ</span>
                    </button>
                    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                      <PrinterIcon className="w-4 h-4" />
                      <span>طباعة A4</span>
                    </button>
                  </div>
                </div>
                <div className="text-xs leading-loose whitespace-pre-line text-[#1A202C] dark:text-[#ECEFF4] bg-[#FAFBFC] dark:bg-[#14171A] rounded-xl p-4 border">
                  {selected.output_text}
                </div>
              </div>
              <div className="text-[11px] text-[#5A6577] flex justify-between print:hidden">
                <span>التاريخ: {selected.created_at}</span>
                <span className="font-mono">Tokens: {selected.tokens_used}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* History */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3 print:hidden">
        <h2 className="text-sm font-bold">سجل التوليدات السابقة ({generations.length})</h2>
        {loading ? (
          <div className="py-6 text-center text-xs text-[#5A6577]">جاري التحميل...</div>
        ) : generations.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#5A6577]">لا توجد توليدات محفوظة بعد.</div>
        ) : (
          <div className="divide-y">
            {generations.map((g) => (
              <div key={g.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <button type="button" onClick={() => setSelected(g)} className="text-right flex-1 hover:text-[#1B5E4B]">
                  <span className="font-bold">{g.title}</span>
                  <span className="text-[11px] text-[#5A6577] mr-2">({g.tool_label} • {g.created_at})</span>
                </button>
                <button type="button" onClick={() => handleDelete(g.id)} className="text-rose-600 p-1">
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
