import { useState } from 'react';
import axios from 'axios';
import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import ApprovalTable from '@/Components/Approvals/ApprovalTable';

export default function Approvals({ records: initialRecords, hasSavedSignature, hasStamp }) {
  const [records, setRecords] = useState(initialRecords || []);
  const [toast, setToast] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const run = async (record, action, body = {}) => {
    setBusyId(record.id);
    try {
      const res = await axios.post(`/principal/approvals/${record.id}/${action}`, body);
      if (res.data?.data?.records) setRecords(res.data.data.records);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر تنفيذ الإجراء.');
    } finally {
      setBusyId(null);
    }
  };

  const renderActions = (record, { notes, setNotes }) => {
    const pending = record.status === 'pending_approval';
    const issued = record.status === 'issued';

    return (
      <div className="space-y-2">
        {pending && (
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="ملاحظات الاعتماد أو التعديل"
            className="w-full px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-[11px]"
          />
        )}

        {pending && (
          <>
            <button
              type="button"
              disabled={busyId === record.id || !hasStamp}
              title={hasStamp ? '' : 'ارفع ختم المدرسة من الإعدادات أولاً'}
              onClick={() => run(record, 'approve', { notes })}
              className="w-full px-3 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              {busyId === record.id ? 'جاري الاعتماد...' : 'اعتماد بالختم والأرشفة'}
            </button>
            <button
              type="button"
              disabled={busyId === record.id}
              onClick={() => run(record, 'return', { notes })}
              className="w-full px-3 py-1.5 rounded-md border border-[#B91C1C] text-[#B91C1C] text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              إعادة للوكيل بملاحظات
            </button>
          </>
        )}

        {issued && (
          <>
            <button
              type="button"
              disabled={busyId === record.id}
              onClick={() => run(record, 'close', { notes })}
              className="w-full px-3 py-1.5 rounded-md border border-[#1F3A5F] text-[#1F3A5F] dark:border-[#60A5FA] dark:text-[#93C5FD] text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              إغلاق السجل
            </button>
            <button
              type="button"
              disabled={busyId === record.id}
              onClick={() => run(record, 'refer', { notes })}
              className="w-full px-3 py-1.5 rounded-md border border-[#5B21B6] text-[#5B21B6] dark:border-[#C4B5FD] dark:text-[#C4B5FD] text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              إحالة إلى إدارة التعليم
            </button>
          </>
        )}

        {!record.is_archived &&
          (issued ||
            record.status === 'closed_or_archived' ||
            record.status === 'referred_to_education_department') && (
            <button
              type="button"
              disabled={busyId === record.id}
              onClick={() => run(record, 'archive')}
              className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              أرشفة يدوية
            </button>
          )}

        {!hasSavedSignature && pending && (
          <p className="text-[10.5px] text-[#B91C1C] dark:text-[#FCA5A5]">
            احفظ توقيعك اليدوي في الإعدادات ليُدرج في السجل المعتمد.
          </p>
        )}
      </div>
    );
  };

  return (
    <PrincipalLayout>
      <Head title="معاملات الاعتماد" />

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5">
        <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">معاملات الاعتماد</h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1 leading-6">
          كل ما رفعه الوكلاء بانتظار اعتمادك. اعتمادك يضع توقيعك وختم المدرسة ويؤرشف السجل تلقائياً، والإعادة ترجع السجل
          للوكيل بملاحظاتك. الإغلاق والإحالة إلى إدارة التعليم من صلاحياتك وحدها.
        </p>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-md text-xs font-semibold border ${
            toast.type === 'success'
              ? 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#B7DFCF] text-[#1B5E4B] dark:text-[#7AC7AE]'
              : 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5]'
          }`}
        >
          {toast.text}
        </div>
      )}

      <ApprovalTable
        records={records}
        actions={renderActions}
        emptyText="لا توجد سجلات مرفوعة للاعتماد بعد."
      />
    </PrincipalLayout>
  );
}
