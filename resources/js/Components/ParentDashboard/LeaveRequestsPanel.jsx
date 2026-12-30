import { useState } from 'react';
import axios from 'axios';

export default function LeaveRequestsPanel({ childrenList = [], initialRequests = [] }) {
  const [requests, setRequests] = useState(initialRequests);
  const [studentId, setStudentId] = useState(childrenList[0]?.id || '');
  const [leaveDate, setLeaveDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pickupTime, setPickupTime] = useState('11:00');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentId || !reason.trim()) return;
    try {
      setSaving(true);
      setMsg(null);
      const { data } = await axios.post('/parent/leave-requests', {
        student_id: Number(studentId),
        leave_date: leaveDate,
        pickup_time: pickupTime,
        reason: reason.trim(),
      });
      setRequests((prev) => [data.leave_request, ...prev]);
      setReason('');
      setMsg(data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'تعذر إرسال طلب الاستئذان.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
      <h2 className="text-sm font-bold">طلبات الاستئذان والموافقات الإلكترونية</h2>

      {msg && (
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {msg}
        </div>
      )}

      {childrenList.length > 0 && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs">
            {childrenList.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="date" value={leaveDate} onChange={(e) => setLeaveDate(e.target.value)} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
          <input type="time" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
          <input type="text" required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="سبب الاستئذان (مثال: موعد طبي)..." className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
          <div className="sm:col-span-4 flex justify-end">
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold cursor-pointer disabled:opacity-50">
              {saving ? 'جارٍ الإرسال...' : 'تقديم طلب استئذان'}
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] text-xs">
        {requests.length === 0 ? (
          <div className="py-4 text-center text-[#5A6577]">لا توجد طلبات استئذان سابقة.</div>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold">{r.student_name} — {r.leave_date} {r.pickup_time ? `(${r.pickup_time})` : ''}</div>
                <div className="text-[#5A6577] dark:text-[#9AA3AF]">{r.reason}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-bold">
                {r.status_label}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
