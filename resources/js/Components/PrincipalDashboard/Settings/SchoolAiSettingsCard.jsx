import { useState } from 'react';
import axios from 'axios';
import {
  BoltIcon,
  CheckCircleIcon,
  CpuChipIcon,
  ExclamationCircleIcon,
  KeyIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { confirmDialog } from '../../../Context/ConfirmContext';

export default function SchoolAiSettingsCard({ aiSetting = {}, aiProviders = [] }) {
  const [provider, setProvider] = useState(aiSetting?.provider || 'gemini');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(aiSetting?.model || 'gemini-2.5-flash');
  const [baseUrl, setBaseUrl] = useState(aiSetting?.base_url || '');
  const [isEnabled, setIsEnabled] = useState(Boolean(aiSetting?.is_enabled));
  const [useWhenQuotaExceeded, setUseWhenQuotaExceeded] = useState(
    aiSetting?.use_when_quota_exceeded !== undefined ? Boolean(aiSetting.use_when_quota_exceeded) : true
  );
  const [hasSavedKey, setHasSavedKey] = useState(Boolean(aiSetting?.has_api_key));
  const [maskedKey, setMaskedKey] = useState(aiSetting?.masked_api_key || null);
  const [lastTest, setLastTest] = useState(
    aiSetting?.last_test_status
      ? { status: aiSetting.last_test_status, message: aiSetting.last_test_message, at: aiSetting.last_tested_at }
      : null
  );

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const activeProviderMeta =
    aiProviders.find((p) => p.value === provider) || aiProviders[0] || {
      value: 'gemini',
      label: 'Google Gemini',
      default_model: 'gemini-2.5-flash',
      suggested_models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
      default_base_url: '',
      requires_base_url: false,
    };

  const handleProviderChange = (nextProvider) => {
    setProvider(nextProvider);
    const meta = aiProviders.find((p) => p.value === nextProvider);
    if (meta) {
      setModel(meta.default_model || '');
      setBaseUrl(meta.requires_base_url ? (baseUrl || meta.default_base_url || '') : '');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const { data } = await axios.put('/principal/settings/ai', {
        provider,
        api_key: apiKey.trim() || null,
        model: model.trim() || activeProviderMeta.default_model,
        base_url: activeProviderMeta.requires_base_url ? (baseUrl.trim() || null) : null,
        is_enabled: isEnabled,
        use_when_quota_exceeded: useWhenQuotaExceeded,
      });
      const saved = data.aiSetting || {};
      setHasSavedKey(Boolean(saved.has_api_key));
      setMaskedKey(saved.masked_api_key || null);
      setApiKey('');
      setFeedback({ type: 'success', text: data.message || 'تم حفظ إعدادات الذكاء الاصطناعي.' });
    } catch (err) {
      const firstErr = err.response?.data?.errors && Object.values(err.response.data.errors)[0]?.[0];
      setFeedback({
        type: 'error',
        text: firstErr || err.response?.data?.message || 'تعذّر حفظ إعدادات الذكاء الاصطناعي.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const { data } = await axios.post('/principal/settings/ai/test', {
        provider,
        api_key: apiKey.trim() || null,
        model: model.trim() || activeProviderMeta.default_model,
        base_url: activeProviderMeta.requires_base_url ? (baseUrl.trim() || null) : null,
      });
      setLastTest({ status: 'ok', message: data.message, at: data.aiSetting?.last_tested_at || 'الآن' });
      setFeedback({ type: 'success', text: data.message });
    } catch (err) {
      const msg = err.response?.data?.message || 'فشل اختبار الاتصال بالمزوّد.';
      setLastTest({ status: 'failed', message: msg, at: 'الآن' });
      setFeedback({ type: 'error', text: msg });
    } finally {
      setTesting(false);
    }
  };

  const handleDeleteKey = async () => {
    if (!(await confirmDialog('هل أنت متأكد من حذف مفتاح الذكاء الاصطناعي الخاص بالمدرسة؟'))) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const { data } = await axios.delete('/principal/settings/ai/key');
      setHasSavedKey(false);
      setMaskedKey(null);
      setApiKey('');
      setIsEnabled(false);
      setLastTest(null);
      setFeedback({ type: 'success', text: data.message || 'تم حذف المفتاح.' });
    } catch {
      setFeedback({ type: 'error', text: 'تعذّر حذف المفتاح.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
            <CpuChipIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              ربط الذكاء الاصطناعي الخاص بالمدرسة (BYOK — أي موديل AI)
            </h2>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              اربط مفتاح API الخاص بمدرستك (Gemini أو ChatGPT أو Claude أو OpenRouter/DeepSeek) ليُستخدم تلقائياً عند انتهاء حصة الباقة أو في الميزات المخصصة لمفتاح المدرسة.
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
            isEnabled && hasSavedKey
              ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-slate-100 dark:bg-[#14171A] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#2B3036]'
          }`}
        >
          {isEnabled && hasSavedKey ? 'مفعّل ومرتبط ✓' : 'غير مفعّل'}
        </span>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-semibold border ${
            feedback.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {feedback.type === 'error' ? (
            <ExclamationCircleIcon className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
              مزوّد الذكاء الاصطناعي *
            </label>
            <select
              value={provider}
              onChange={(e) => handleProviderChange(e.target.value)}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
            >
              {aiProviders.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
              اسم الموديل (Model)
            </label>
            <input
              type="text"
              dir="ltr"
              list="school-ai-suggested-models"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder={activeProviderMeta.default_model}
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono text-left"
            />
            <datalist id="school-ai-suggested-models">
              {(activeProviderMeta.suggested_models || []).map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </div>

          {activeProviderMeta.requires_base_url && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
                رابط Base URL *
              </label>
              <input
                type="url"
                dir="ltr"
                required
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://openrouter.ai/api/v1 أو https://api.deepseek.com/v1"
                className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono text-left"
              />
            </div>
          )}

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="text-xs font-semibold text-[#4A5568] dark:text-[#CBD5E1] inline-flex items-center gap-1">
                <KeyIcon className="w-3.5 h-3.5 text-[#1B5E4B]" />
                <span>مفتاح API السري (يُحفظ مشفّراً)</span>
              </label>
              {hasSavedKey && maskedKey && (
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded">
                  المحفوظ: {maskedKey}
                </span>
              )}
            </div>
            <input
              type="password"
              dir="ltr"
              autoComplete="new-password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={
                hasSavedKey
                  ? 'اتركه فارغاً للإبقاء على المفتاح المحفوظ أو أدخل مفتاحاً جديداً...'
                  : 'أدخل مفتاح API الخاص بمزوّد الذكاء الاصطناعي...'
              }
              className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono text-left"
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] cursor-pointer">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={(e) => setIsEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B] cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                تفعيل مفتاح الذكاء الاصطناعي الخاص بالمدرسة
              </div>
              <div className="text-[11px] text-[#5A6577]">يسمح للمنصة باستخدام مفتاحك المشفّر</div>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F7F9FB] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] cursor-pointer">
            <input
              type="checkbox"
              checked={useWhenQuotaExceeded}
              onChange={(e) => setUseWhenQuotaExceeded(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B] cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                التحويل التلقائي عند انتهاء ليمت الباقة
              </div>
              <div className="text-[11px] text-[#5A6577]">
                عندما ينتهي الرصيد الشهري للباقة يستمر العمل تلقائياً على مفتاحك
              </div>
            </div>
          </label>
        </div>

        {lastTest && (
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] flex flex-wrap items-center gap-2">
            <span className={lastTest.status === 'ok' ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
              آخر اختبار ({lastTest.at}): {lastTest.status === 'ok' ? 'ناجح ✓' : 'فشل ✕'}
            </span>
            <span>— {lastTest.message}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={testing || (!apiKey.trim() && !hasSavedKey)}
              onClick={handleTest}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C6DED4] dark:border-[#2C4B40] bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <BoltIcon className="w-4 h-4" />
              <span>{testing ? 'جاري الاختبار...' : 'اختبار الاتصال'}</span>
            </button>

            {hasSavedKey && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteKey}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <TrashIcon className="w-4 h-4" />
                <span>{deleting ? 'حذف...' : 'حذف المفتاح'}</span>
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ إعدادات الذكاء الاصطناعي'}
          </button>
        </div>
      </form>
    </div>
  );
}
