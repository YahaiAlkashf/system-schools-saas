import { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';

export default function SelfUpdatePortal({ updateRequest }) {
  const fields = Array.isArray(updateRequest.fields) ? updateRequest.fields : [];
  const initialValues = updateRequest.initial_values || {};

  const [form, setForm] = useState(() => {
    const init = {};
    fields.forEach((f) => {
      init[f.key] = initialValues[f.key] ?? '';
    });
    if (!init.name) init.name = updateRequest.target_name || '';
    return init;
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(updateRequest.status !== 'pending');
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const { data } = await axios.post(
        `/update/${updateRequest.target_type}/${updateRequest.token}`,
        form
      );
      setSubmitted(true);
      setFeedback({ kind: 'success', text: data.message });
    } catch (err) {
      const firstErr = err.response?.data?.errors && Object.values(err.response.data.errors)[0]?.[0];
      setFeedback({
        kind: 'error',
        text: firstErr || err.response?.data?.message || 'تحقق من البيانات المدخلة.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head title={`تحديث البيانات — ${updateRequest.school_name}`} />
      <div dir="rtl" className="min-h-screen bg-[#F7F9FB] py-8 px-4 flex items-center justify-center">
        <div className="w-full max-w-2xl bg-white border border-[#E2E6EC] rounded-2xl shadow-sm p-6 space-y-5">
          <div className="text-center border-b border-[#E2E6EC] pb-4 space-y-1">
            <div className="text-xs font-bold text-[#1B5E4B]">{updateRequest.school_name}</div>
            <h1 className="text-lg font-extrabold text-[#1A202C]">
              بوابة التحديث الذاتي ({updateRequest.target_type_label})
            </h1>
            <p className="text-xs text-[#5A6577]">
              بياناتك المسجلة حالياً معبّأة بالأسفل — عدّل فقط ما تغيّر ثم اضغط إرسال لاعتمادها من إدارة المدرسة.
            </p>
            {updateRequest.expires_at && !submitted && !updateRequest.is_expired && (
              <div className="text-[11px] text-[#7A869A]">
                صلاحية الرابط حتى: <span className="font-mono font-bold">{updateRequest.expires_at}</span>
              </div>
            )}
          </div>

          {feedback && (
            <div
              className={`px-4 py-3 rounded-lg text-xs font-bold border ${
                feedback.kind === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {updateRequest.is_expired ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 text-center space-y-1">
              <div className="text-sm font-extrabold text-amber-900">انتهت صلاحية هذا الرابط</div>
              <div className="text-xs text-amber-800">
                يرجى التواصل مع إدارة المدرسة لإرسال رابط تحديث ذاتي جديد.
              </div>
            </div>
          ) : submitted ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-1">
              <div className="text-sm font-extrabold text-emerald-800">تم استلام طلب التحديث بنجاح ✓</div>
              <div className="text-xs text-emerald-700">
                سيتم مراجعة التعديلات ومزامنتها في المنصة بعد اعتماد إدارة المدرسة.
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {fields.map((f) => {
                  const isFullWidth = f.type === 'textarea' || f.key === 'address' || f.key === 'chronic_diseases';
                  return (
                    <div key={f.key} className={isFullWidth ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-bold text-[#1A202C] mb-1">
                        {f.label} {f.required ? <span className="text-rose-600">*</span> : null}
                      </label>
                      {f.type === 'textarea' ? (
                        <textarea
                          rows={2}
                          required={Boolean(f.required)}
                          value={form[f.key] ?? ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                          className="w-full rounded-xl border border-[#D4DAE2] px-3 py-2 text-xs bg-[#FAFBFC] focus:bg-white"
                        />
                      ) : (
                        <input
                          type={f.type || 'text'}
                          required={Boolean(f.required)}
                          dir={f.dir || 'rtl'}
                          value={form[f.key] ?? ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                          className={`w-full rounded-xl border border-[#D4DAE2] px-3 py-2 text-xs bg-[#FAFBFC] focus:bg-white ${
                            f.dir === 'ltr' ? 'font-mono text-right' : ''
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'جاري الإرسال...' : 'إرسال البيانات المحدّثة لإدارة المدرسة'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
