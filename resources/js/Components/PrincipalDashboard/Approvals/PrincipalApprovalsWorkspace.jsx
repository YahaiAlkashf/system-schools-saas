import { useCallback, useEffect, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  ArrowRightIcon,
  ArrowUturnRightIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';
import DynamicFormPreview from '../FormEngine/DynamicFormPreview';
import { hydrateFormStateFromRecord } from '../FormEngine/formHelpers';
import { downloadFormAsWord } from '../FormEngine/exportFormWord';
import { ALL_VP_SCHEMAS } from '../../VicePrincipalDashboard/Forms/vpOperationalSchemas';
import { ALL_COUNSELOR_SCHEMAS } from '../../CounselorDashboard/Forms/counselorSchemas';
import { ALL_ADMIN_STAFF_SCHEMAS } from '../../AdminStaffDashboard/Forms/adminStaffSchemas';
import PrincipalAbsenceInquiriesSection from './PrincipalAbsenceInquiriesSection';
import { useSchoolStampSelector } from '../../../hooks/useSchoolStampSelector';
import SchoolStampSelector from '../../Common/SchoolStampSelector';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const ALL_APPROVABLE_SCHEMAS = [
  ...ALL_VP_SCHEMAS,
  ...ALL_COUNSELOR_SCHEMAS,
  ...ALL_ADMIN_STAFF_SCHEMAS,
];

const STATUS_BADGE = {
  pending_approval: 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]',
  returned: 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]',
  issued: 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]',
  draft: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
};

export default function PrincipalApprovalsWorkspace() {
  const { props } = usePage();
  const user = props.auth?.user;
  const branding = props.auth?.branding;
  const {
    schoolOptions,
    selectedKey: selectedSchoolKey,
    setSelectedKey: setSelectedSchoolKey,
    activeStampSrc,
  } = useSchoolStampSelector();

  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({ all: 0, pending_approval: 0, returned: 0, issued: 0 });
  const [statusFilter, setStatusFilter] = useState('pending_approval');
  const [sectionTab, setSectionTab] = useState('forms'); // 'forms' | 'inquiries'
  const [pendingInquiriesCount, setPendingInquiriesCount] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedSchema, setSelectedSchema] = useState(null);
  const [formState, setFormState] = useState(null);
  const [openingId, setOpeningId] = useState(null);

  const [returnNotes, setReturnNotes] = useState('');
  const [actionBusy, setActionBusy] = useState(null); // 'approve' | 'return'
  const [actionError, setActionError] = useState('');
  const [toast, setToast] = useState(null);

  const recordsPag = usePagination(records, 10);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/principal/approvals/records', {
        params: {
          status: statusFilter || undefined,
          search: search || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setRecords(res.data.records || []);
      setCounts(res.data.counts || { all: 0, pending_approval: 0, returned: 0, issued: 0 });
    } catch {
      showToast('تعذر تحميل طلبات الاعتماد.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchRecords, 180);
    return () => clearTimeout(timer);
  }, [fetchRecords]);

  const handleOpen = async (item) => {
    setOpeningId(item.id);
    setActionError('');
    try {
      const res = await axios.get(`/principal/approvals/records/${item.id}`, {
        headers: { Accept: 'application/json' },
      });
      const rec = res.data.record;
      const schema = ALL_APPROVABLE_SCHEMAS.find((s) => s.key === rec.form_key);
      if (!schema) {
        showToast('لم يتم العثور على قالب هذا النموذج للمعاينة.', 'error');
        return;
      }
      setSelectedRecord(rec);
      setSelectedSchema(schema);
      setReturnNotes(rec.review_notes || '');
      setFormState(hydrateFormStateFromRecord(schema, rec, user, branding));
    } catch {
      showToast('تعذر فتح المعاملة للمراجعة.', 'error');
    } finally {
      setOpeningId(null);
    }
  };

  const handleApprove = async () => {
    if (!selectedRecord) return;
    setActionBusy('approve');
    setActionError('');
    try {
      const res = await axios.post(`/principal/approvals/records/${selectedRecord.id}/approve`, {
        review_notes: returnNotes.trim() || null,
      });
      const updated = res.data.record;
      setSelectedRecord((prev) => ({
        ...prev,
        status: updated.status,
        status_label: updated.status_label,
        approved_at: updated.approved_at,
        approver_name: updated.approver_name,
        approver_signature: updated.approver_signature,
      }));
      showToast(res.data.message || 'تم اعتماد المعاملة بنجاح.');
      fetchRecords();
      router.reload({ only: ['notifications'] });
    } catch (err) {
      setActionError(err.response?.data?.message || 'تعذر اعتماد المعاملة.');
    } finally {
      setActionBusy(null);
    }
  };

  const handleReturn = async () => {
    if (!selectedRecord) return;
    if (returnNotes.trim().length < 3) {
      setActionError('يرجى كتابة ملاحظة واضحة للوكيل قبل إعادة المعاملة.');
      return;
    }
    setActionBusy('return');
    setActionError('');
    try {
      const res = await axios.post(`/principal/approvals/records/${selectedRecord.id}/return`, {
        review_notes: returnNotes.trim(),
      });
      const updated = res.data.record;
      setSelectedRecord((prev) => ({
        ...prev,
        status: updated.status,
        status_label: updated.status_label,
        review_notes: updated.review_notes,
      }));
      showToast(res.data.message || 'تمت إعادة المعاملة للوكيل للتعديل.');
      fetchRecords();
      router.reload({ only: ['notifications'] });
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstErr = errors ? Object.values(errors).flat()[0] : null;
      setActionError(firstErr || err.response?.data?.message || 'تعذر إعادة المعاملة.');
    } finally {
      setActionBusy(null);
    }
  };

  const approvalMeta = selectedRecord
    ? {
        status: selectedRecord.status,
        submitterName: selectedRecord.submitter_name,
        submitterSignature: selectedRecord.submitter_signature,
        approverName: selectedRecord.approver_name || user?.name,
        approverSignature: selectedRecord.approver_signature || branding?.signature_data,
        stampDataUri: activeStampSrc || branding?.stamp_data_uri || branding?.stamp_url,
      }
    : null;

  return (
    <>
      {toast && (
        <div
          className={`no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          <CheckCircleIcon className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {!selectedRecord ? (
        <div className="space-y-5">
          <div>
            <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">طلبات اعتماد الوكلاء</h1>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
              مراجعة النماذج والمعاملات واستفسارات غياب المعلمين المرفوعة من وكلاء المدرسة واعتمادها رسمياً بالتوقيع والختم
            </p>
          </div>

          {/* Primary Section Switcher */}
          <div className="no-print flex flex-wrap items-center gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2.5">
            <button
              type="button"
              onClick={() => setSectionTab('forms')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-extrabold transition-colors cursor-pointer ${
                sectionTab === 'forms'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#CBD5E1] border border-[#E2E6EC] dark:border-[#2B3036]'
              }`}
            >
              <span>نماذج ومعاملات الوكلاء</span>
              {counts.pending_approval > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px]">
                  {counts.pending_approval}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('inquiries')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-extrabold transition-colors cursor-pointer ${
                sectionTab === 'inquiries'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#CBD5E1] border border-[#E2E6EC] dark:border-[#2B3036]'
              }`}
            >
              <span>استفسارات غياب المعلمين</span>
              {pendingInquiriesCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px]">
                  {pendingInquiriesCount}
                </span>
              )}
            </button>
          </div>

          {sectionTab === 'inquiries' ? (
            <PrincipalAbsenceInquiriesSection onPendingCountChange={setPendingInquiriesCount} />
          ) : (
          <>
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'pending_approval', label: 'بانتظار الاعتماد', count: counts.pending_approval },
              { key: 'returned', label: 'مُعادة للتعديل', count: counts.returned },
              { key: 'issued', label: 'معتمدة نهائياً', count: counts.issued },
              { key: '', label: 'الكل', count: counts.all },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab.key
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                    : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    statusFilter === tab.key
                      ? 'bg-white/20 text-white'
                      : 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
            <div className="relative">
              <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث بعنوان النموذج، رقمه، اسم الوكيل، أو المعني..."
                className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B]"
              />
            </div>
          </div>

          {/* Records Table */}
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                جاري تحميل المعاملات...
              </div>
            ) : records.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <CheckBadgeIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
                <p className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                  لا توجد معاملات مطابقة في هذه القائمة حالياً.
                </p>
              </div>
            ) : (
              <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                      <th className="py-2.5 px-3 font-semibold">النموذج</th>
                      <th className="py-2.5 px-3 font-semibold">العنوان</th>
                      <th className="py-2.5 px-3 font-semibold">رافع المعاملة</th>
                      <th className="py-2.5 px-3 font-semibold">المعني / الموضوع</th>
                      <th className="py-2.5 px-3 font-semibold">تاريخ الرفع</th>
                      <th className="py-2.5 px-3 font-semibold">الحالة</th>
                      <th className="py-2.5 px-3 font-semibold text-center">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {recordsPag.paginatedItems.map((rec) => (
                      <tr key={rec.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C] transition-colors">
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[#1F3A5F] dark:text-[#93C5FD] text-[11px] font-bold">
                            {rec.form_code}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                          {rec.title}
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF] whitespace-nowrap">
                          {rec.submitter_name}
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                          {rec.subject_name || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF] whitespace-nowrap font-mono text-[11px]">
                          {rec.submitted_at || rec.record_date || '—'}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="flex flex-col items-start gap-1">
                            <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[rec.status] || STATUS_BADGE.draft}`}>
                              {rec.status_label}
                            </span>
                            {rec.review_notes && (
                              <ContentModalButton
                                label="عرض الملاحظة"
                                title="ملاحظة المراجعة"
                                subtitle={rec.title}
                                content={rec.review_notes}
                                metadata={[
                                  { label: 'النموذج', value: rec.form_code },
                                  { label: 'رافع المعاملة', value: rec.submitter_name },
                                  { label: 'الحالة', value: rec.status_label },
                                ]}
                              />
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            disabled={openingId === rec.id}
                            onClick={() => handleOpen(rec)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <EyeIcon className="w-3.5 h-3.5" />
                            <span>{openingId === rec.id ? 'فتح...' : rec.status === 'pending_approval' ? 'مراجعة واعتماد' : 'معاينة'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={recordsPag.page}
                totalPages={recordsPag.totalPages}
                totalItems={recordsPag.totalItems}
                perPage={recordsPag.perPage}
                onPageChange={recordsPag.setPage}
              />
            </>
            )}
          </div>
          </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Top bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedRecord(null);
                  setSelectedSchema(null);
                  setFormState(null);
                  setActionError('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
              >
                <ArrowRightIcon className="w-4 h-4" />
                <span>العودة للطلبات</span>
              </button>
              <SchoolStampSelector
                compact
                schoolOptions={schoolOptions}
                selectedKey={selectedSchoolKey}
                onChange={(key, schoolOpt) => {
                  setSelectedSchoolKey(key);
                  setFormState((prev) =>
                    prev
                      ? {
                          ...prev,
                          headerMeta: {
                            ...(prev.headerMeta || {}),
                            schoolName: schoolOpt?.name || prev.headerMeta?.schoolName || '',
                          },
                          signatureMeta: {
                            ...(prev.signatureMeta || {}),
                            selectedSchoolKey: key,
                            stampDataUri: schoolOpt?.stamp_data_uri || null,
                            stampUrl: schoolOpt?.stamp_url || null,
                            includeStamp: Boolean(schoolOpt?.stamp_data_uri || schoolOpt?.stamp_url),
                          },
                        }
                      : prev
                  );
                }}
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    {selectedRecord.title}
                  </h1>
                  <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[selectedRecord.status] || STATUS_BADGE.draft}`}>
                    {selectedRecord.status_label}
                  </span>
                </div>
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                  مرفوع من: {selectedRecord.submitter_name} • رقم النموذج: {selectedRecord.form_code}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1F3A5F] text-[#1F3A5F] dark:border-[#60A5FA] dark:text-[#93C5FD] text-xs font-semibold cursor-pointer"
              >
                <PrinterIcon className="w-4 h-4" />
                <span>طباعة / PDF</span>
              </button>
              <button
                type="button"
                onClick={() => downloadFormAsWord(selectedSchema, formState)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#1B5E4B] text-[#1B5E4B] dark:border-[#2D8A6E] dark:text-[#7AC7AE] text-xs font-semibold cursor-pointer"
              >
                <DocumentTextIcon className="w-4 h-4" />
                <span>Word</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Decision Panel */}
            <div className="no-print xl:col-span-4 space-y-4">
              <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-4">
                <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">قرار مدير المدرسة</h2>

                <div className="space-y-2 text-xs text-[#4A5568] dark:text-[#9AA3AF] bg-[#F7F8FA] dark:bg-[#14171A] rounded-md p-3 border border-[#E2E6EC] dark:border-[#2B3036]">
                  <div className="flex justify-between">
                    <span>رافع المعاملة:</span>
                    <span className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{selectedRecord.submitter_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>تاريخ الرفع:</span>
                    <span className="font-mono">{selectedRecord.submitted_at || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>توقيع الوكيل:</span>
                    <span className="font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                      {selectedRecord.submitter_signature ? 'مرفق تلقائياً' : 'غير مسجّل'}
                    </span>
                  </div>
                </div>

                {selectedRecord.status === 'issued' ? (
                  <div className="rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#1B5E4B]/30 p-3 text-xs text-[#1B5E4B] dark:text-[#7AC7AE] space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckBadgeIcon className="w-4 h-4" />
                      <span>تم اعتماد هذه المعاملة نهائياً</span>
                    </div>
                    <div className="text-[11px]">
                      تاريخ الاعتماد: <span className="font-mono">{selectedRecord.approved_at || '—'}</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                        ملاحظة المدير (مطلوبة عند الإعادة للتعديل، اختيارية عند الاعتماد)
                      </label>
                      <textarea
                        rows={4}
                        value={returnNotes}
                        onChange={(e) => setReturnNotes(e.target.value)}
                        placeholder="اكتب أي توجيه أو تعديل مطلوب من الوكيل..."
                        className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B]"
                      />
                    </div>

                    {actionError && (
                      <div className="flex items-start gap-2 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] p-2.5 text-[11px] text-[#B91C1C] dark:text-[#FCA5A5]">
                        <ExclamationTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{actionError}</span>
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        disabled={Boolean(actionBusy)}
                        onClick={handleApprove}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <CheckBadgeIcon className="w-4 h-4" />
                        <span>{actionBusy === 'approve' ? 'جاري الاعتماد...' : 'اعتماد نهائي بالتوقيع والختم'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(actionBusy)}
                        onClick={handleReturn}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-[#B91C1C] text-[#B91C1C] dark:border-[#F87171] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <ArrowUturnRightIcon className="w-4 h-4" />
                        <span>{actionBusy === 'return' ? 'جاري الإعادة...' : 'إعادة للوكيل للتعديل'}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Live A4 Preview */}
            <div className="xl:col-span-8 xl:h-[calc(100vh-11rem)]">
              <DynamicFormPreview
                schema={selectedSchema}
                formState={formState}
                approvalMeta={approvalMeta}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
