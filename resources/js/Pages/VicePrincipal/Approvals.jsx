import { useState } from 'react';
import axios from 'axios';
import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '@/Layouts/VicePrincipalLayout';
import ApprovalTable from '@/Components/Approvals/ApprovalTable';
import SignaturePad from '@/Components/PrincipalDashboard/Common/SignaturePad';

const EMPTY_LINK_FORM = { signer_name: '', signer_role: '', valid_days: 7 };
const EDITABLE = ['draft', 'in_progress', 'returned'];
const ARCHIVABLE = ['issued', 'closed_or_archived', 'referred_to_education_department'];

export default function Approvals({ records: initialRecords, hasSavedSignature }) {
  const [records, setRecords] = useState(initialRecords || []);
  const [toast, setToast] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [signing, setSigning] = useState(null);
  const [linkForm, setLinkForm] = useState({ recordId: null, ...EMPTY_LINK_FORM });
  const [generatedUrl, setGeneratedUrl] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const run = async (id, request) => {
    setBusyId(id);
    try {
      const res = await request();
      if (res.data?.data?.records) setRecords(res.data.data.records);
      showToast('success', res.data.message);
      return res;
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر تنفيذ الإجراء.');
      return null;
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmit = async (record, signatureData) => {
    const res = await run(record.id, () =>
      axios.post(`/vice-principal/approvals/${record.id}/submit`, { signature_data: signatureData || null })
    );
    if (res) setSigning(null);
  };

  const handleCreateLink = async (record) => {
    const res = await run(record.id, () =>
      axios.post(`/vice-principal/approvals/${record.id}/signature-links`, linkForm)
    );
    if (res) {
      setGeneratedUrl({ url: res.data.url });
      setLinkForm({ recordId: null, ...EMPTY_LINK_FORM });
    }
  };

  const renderActions = (record) => {
    const editable = EDITABLE.includes(record.status);
    const canArchive = ARCHIVABLE.includes(record.status) && !record.is_archived;

    return (
      <div className="space-y-2">
        {editable && (
          <button
            type="button"
            disabled={busyId === record.id}
            onClick={() => (hasSavedSignature ? handleSubmit(record) : setSigning({ record }))}
            className="w-full px-3 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
          >
            {busyId === record.id ? 'جاري الرفع...' : 'رفع للاعتماد بتوقيعي'}
          </button>
        )}

        {record.status === 'returned' && record.review_notes && (
          <p className="text-[10.5px] text-[#B91C1C] dark:text-[#FCA5A5] leading-5">
            ملاحظات المدير: {record.review_notes}
          </p>
        )}

        {editable && (
          <button
            type="button"
            onClick={() => setLinkForm({ recordId: record.id, ...EMPTY_LINK_FORM })}
            className="w-full px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-[11px] font-semibold cursor-pointer"
          >
            رابط توقيع خارجي
          </button>
        )}

        {record.signature_links
          .filter((link) => link.is_usable)
          .map((link) => (
            <button
              key={link.id}
              type="button"
              disabled={busyId === record.id}
              onClick={() =>
                run(record.id, () => axios.delete(`/vice-principal/approvals/signature-links/${link.id}`))
              }
              className="w-full px-3 py-1.5 rounded-md text-[11px] font-semibold text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            >
              إلغاء رابط {link.signer_name}
            </button>
          ))}

        {canArchive && (
          <button
            type="button"
            disabled={busyId === record.id}
            onClick={() => run(record.id, () => axios.post(`/vice-principal/approvals/${record.id}/archive`))}
            className="w-full px-3 py-1.5 rounded-md border border-[#1F3A5F] text-[#1F3A5F] dark:border-[#60A5FA] dark:text-[#93C5FD] text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
          >
            أرشفة يدوية
          </button>
        )}
      </div>
    );
  };

  const activeLinkRecord = linkForm.recordId ? records.find((r) => r.id === linkForm.recordId) : null;

  return (
    <VicePrincipalLayout>
      <Head title="معاملات الاعتماد" />

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5">
        <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">معاملات الاعتماد</h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1 leading-6">
          دورة الاعتماد على مرحلتين: أنت تعدّ النموذج وتوقّعه وترفعه، ثم يعتمده مدير المدرسة بختم المدرسة أو يعيده إليك
          بملاحظات التعديل. المدير وحده يغلق السجل أو يحيله إلى إدارة التعليم، ويُؤرشف السجل تلقائياً بعد الاعتماد.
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

      {generatedUrl && (
        <div className="p-3 rounded-md bg-[#EEF2F7] dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] text-xs space-y-2">
          <p className="font-semibold text-[#1F3A5F] dark:text-[#93C5FD]">
            رابط التوقيع جاهز. انسخه وشاركه مع الموقّع بنفسك، لن يرسل النظام أي رسالة. يظهر الرابط مرة واحدة فقط.
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={generatedUrl.url}
              onFocus={(e) => e.target.select()}
              className="flex-1 px-2.5 py-1.5 rounded-md border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#14171A] text-[11px] font-mono"
            />
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(generatedUrl.url)}
              className="px-3 py-1.5 rounded-md bg-[#1F3A5F] text-white text-[11px] font-semibold cursor-pointer"
            >
              نسخ
            </button>
            <button
              type="button"
              onClick={() => setGeneratedUrl(null)}
              className="px-2.5 py-1.5 rounded-md border border-[#CBD5E1] text-[11px] font-semibold cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}

      {activeLinkRecord && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateLink(activeLinkRecord);
          }}
          className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold mb-1">اسم الموقّع</label>
            <input
              type="text"
              required
              value={linkForm.signer_name}
              onChange={(e) => setLinkForm((p) => ({ ...p, signer_name: e.target.value }))}
              placeholder="مثال: أ. محمد الغامدي"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1">صفة الموقّع (اختياري)</label>
            <input
              type="text"
              value={linkForm.signer_role}
              onChange={(e) => setLinkForm((p) => ({ ...p, signer_role: e.target.value }))}
              placeholder="مثال: ولي أمر"
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold mb-1">صلاحية (أيام)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={linkForm.valid_days}
                onChange={(e) => setLinkForm((p) => ({ ...p, valid_days: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
            <button type="submit" className="px-3 py-2 rounded-md bg-[#1B5E4B] text-white text-xs font-semibold cursor-pointer">
              إنشاء
            </button>
            <button
              type="button"
              onClick={() => setLinkForm({ recordId: null, ...EMPTY_LINK_FORM })}
              className="px-2.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {signing && (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-bold">توقيع الوكيل على: {signing.record.title}</h3>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            ارسم توقيعك هنا لهذه المعاملة، أو احفظه في الإعدادات ليُستخدم تلقائياً في المرات القادمة.
          </p>
          <SignaturePad
            onSave={(dataUrl) => handleSubmit(signing.record, dataUrl)}
            saveLabel="توقيع ورفع للاعتماد"
            height={150}
          />
          <button
            type="button"
            onClick={() => setSigning(null)}
            className="text-[11px] font-semibold text-[#B91C1C] cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      )}

      <ApprovalTable
        records={records}
        actions={renderActions}
        emptyText="لا توجد سجلات لك بعد. أنشئ نموذجاً من صفحات النماذج ليظهر هنا للرفع والاعتماد."
      />
    </VicePrincipalLayout>
  );
}
