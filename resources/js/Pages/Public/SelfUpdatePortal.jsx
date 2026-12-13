import { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';

export default function SelfUpdatePortal({ updateRequest }) {
  const [form, setForm] = useState({
    name: updateRequest.target_name || '',
    phone: updateRequest.target_phone || '',
    email: '',
    specialty_or_address: '',
    parent_name: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(updateRequest.status !== 'pending');
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await axios.post(`/update/${updateRequest.target_type}/${updateRequest.token}`, form);
      setSubmitted(true);
      setFeedback({ kind: 'success', text: data.message });
    } catch (err) {
      setFeedback({ kind: 'error', text: err.response?.data?.message || 'تحقق من البيانات المدخلة.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head title={`تحديث البيانات — ${updateRequest.school_name}`} />
      <div dir="rtl" className="min-h-screen bg-[#F7F9FB] py-10 px-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white border border-[#E2E6EC] rounded-2xl shadow-sm p-6 space-y-5">
          <div className="text-center border-b pb-4">
            <div className="text-xs font-bold text-[#1B5E4B]">{updateRequest.school_name}</div>
            <h1 className="text-lg font-extrabold text-[#1A202C] mt-1">
              بوابة التحديث الذاتي ({updateRequest.target_type_label})
            </h1>
          </div>

          {feedback && (
            <div className={`px-4 py-3 rounded-lg text-xs font-bold border ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
              {feedback.text}
            </div>
          )}

          {submitted ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-1">
              <div className="text-sm font-extrabold text-emerald-800">تم استلام طلب التحديث بنجاح ✓</div>
              <div className="text-xs text-emerald-700">سيتم مراجعة البيانات واعتمادها من قبل إدارة المدرسة.</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">الاسم الكامل *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">رقم الجوال المحدّث</label>
                <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-xs font-mono" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">البريد الإلكتروني</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  {updateRequest.target_type === 'teacher' ? 'التخصص / النصاب' : 'العنوان الوطني / الحي'}
                </label>
                <input type="text" value={form.specialty_or_address} onChange={(e) => setForm({ ...form, specialty_or_address: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">ملاحظات إضافية</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-xs" />
              </div>

              <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-sm font-bold">
                {submitting ? 'جاري الإرسال...' : 'إرسال البيانات المحدّثة للإدارة'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
