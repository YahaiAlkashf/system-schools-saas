import { useState } from 'react';
import axios from 'axios';

export default function ParentMessagesPanel({ childrenList = [], initialMessages = [] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [studentId, setStudentId] = useState(childrenList[0]?.id || '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    try {
      setSaving(true);
      setMsg(null);
      const { data } = await axios.post('/parent/messages', {
        student_id: studentId ? Number(studentId) : null,
        subject: subject.trim(),
        body: body.trim(),
      });
      setMessages((prev) => [data.item, ...prev]);
      setSubject('');
      setBody('');
      setMsg(data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'تعذر إرسال الرسالة.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
      <h2 className="text-sm font-bold">التواصل المباشر مع إدارة المدرسة والمرشد</h2>

      {msg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs">
            <option value="">استفسار عام</option>
            {childrenList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="عنوان الرسالة..." className="sm:col-span-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
        </div>
        <textarea rows={3} required value={body} onChange={(e) => setBody(e.target.value)} placeholder="اكتب رسالتك لإدارة المدرسة أو المرشد الطلابي..." className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-white text-xs font-bold cursor-pointer disabled:opacity-50">
            {saving ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] text-xs">
        {messages.length === 0 ? (
          <div className="py-4 text-center text-[#5A6577]">لا توجد مراسلات سابقة.</div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="py-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">{m.subject} ({m.student_name})</span>
                <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1E3A5F] dark:text-[#93C5FD] text-[10.5px] font-bold">
                  {m.status_label}
                </span>
              </div>
              <p className="text-[#5A6577] dark:text-[#9AA3AF]">{m.body}</p>
              {m.reply_body && (
                <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200 mt-1">
                  <strong>رد المدرسة:</strong> {m.reply_body}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
