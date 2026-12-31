import { useCallback, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  ArrowRightIcon,
  CheckBadgeIcon,
  ClipboardDocumentCheckIcon,
  DocumentTextIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';
import DynamicFormPreview from '../../PrincipalDashboard/FormEngine/DynamicFormPreview';
import { hydrateFormStateFromRecord } from '../../PrincipalDashboard/FormEngine/formHelpers';
import { downloadFormAsWord } from '../../PrincipalDashboard/FormEngine/exportFormWord';
import { ALL_VP_SCHEMAS } from '../Forms/vpOperationalSchemas';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const STATUS_BADGE = {
  pending_approval: 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]',
  returned: 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]',
  issued: 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]',
  draft: 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]',
};

export default function VpApprovalsWorkspace() {
  const { props } = usePage();
  const user = props.auth?.user;
  const branding = props.auth?.branding;

  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({ all: 0, pending_approval: 0, returned: 0, issued: 0, draft: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedSchema, setSelectedSchema] = useState(null);
  const [formState, setFormState] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const pag = usePagination(records, 10);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/vice-principal/approvals/records', {
        params: {
          status: statusFilter || undefined,
          search: search || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setRecords(res.data.records || []);
      setCounts(res.data.counts || { all: 0, pending_approval: 0, returned: 0, issued: 0, draft: 0 });
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(fetchRecords, 180);
    return () => clearTimeout(timer);
  }, [fetchRecords]);

  const handlePreview = async (item) => {
    setOpeningId(item.id);
    try {
      const res = await axios.get(`/vice-principal/approvals/records/${item.id}`, {
        headers: { Accept: 'application/json' },
      });
      const rec = res.data.record;
      const schema = ALL_VP_SCHEMAS.find((s) => s.key === rec.form_key);
      if (!schema) return;
      setSelectedRecord(rec);
      setSelectedSchema(schema);
      setFormState(hydrateFormStateFromRecord(schema, rec, user, branding));
    } finally {
      setOpeningId(null);
    }
  };

  const approvalMeta = selectedRecord
    ? {
        status: selectedRecord.status,
        submitterName: selectedRecord.submitter_name || user?.name,
        submitterSignature: selectedRecord.submitter_signature || branding?.signature_data,
        approverName: selectedRecord.approver_name,
        approverSignature: selectedRecord.approver_signature,
        stampDataUri: branding?.stamp_data_uri,
      }
    : null;

  return !selectedRecord ? (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">معاملات الاعتماد لدى المدير</h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
          متابعة جميع النماذج المرفوعة لمدير المدرسة، قراءة ملاحظات الإعادة للتعديل، وطباعة المعاملات المعتمدة بالختم الرسمي
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: '', label: 'الكل', count: counts.all },
          { key: 'pending_approval', label: 'بانتظار الاعتماد', count: counts.pending_approval },
          { key: 'returned', label: 'مُعادة للتعديل', count: counts.returned },
          { key: 'issued', label: 'معتمدة وجاهزة للطباعة', count: counts.issued },
          { key: 'draft', label: 'مسودات', count: counts.draft },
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
            placeholder="ابحث بعنوان النموذج، رمزه، أو المعني..."
            className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B]"
          />
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">جاري تحميل المعاملات...</div>
        ) : records.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <ClipboardDocumentCheckIcon className="w-9 h-9 text-[#9AA3AF] mx-auto" />
            <p className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
              لا توجد معاملات في هذه القائمة حالياً.
            </p>
          </div>
        ) : (
          <>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF]">
                  <th className="py-2.5 px-3 font-semibold">النموذج</th>
                  <th className="py-2.5 px-3 font-semibold">العنوان والملاحظة</th>
                  <th className="py-2.5 px-3 font-semibold">المعني / الموضوع</th>
                  <th className="py-2.5 px-3 font-semibold">التاريخ</th>
                  <th className="py-2.5 px-3 font-semibold">الحالة</th>
                  <th className="py-2.5 px-3 font-semibold text-center">معاينة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {pag.paginatedItems.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C] transition-colors">
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[#1F3A5F] dark:text-[#93C5FD] text-[11px] font-bold">
                        {rec.form_code}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{rec.title}</div>
                      {rec.review_notes && (
                        <div className="mt-1">
                          <ContentModalButton
                            label="عرض الملاحظة"
                            title="ملاحظة المدير"
                            subtitle={`${rec.title} — نموذج ${rec.form_code}`}
                            content={rec.review_notes}
                            metadata={[
                              { label: 'الحالة', value: rec.status_label },
                              { label: 'المعني / الموضوع', value: rec.subject_name },
                            ]}
                            className={
                              rec.status === 'returned'
                                ? 'border-red-200 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100'
                                : ''
                            }
                          />
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                      {rec.subject_name || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF] whitespace-nowrap font-mono text-[11px]">
                      {rec.approved_at || rec.submitted_at || rec.updated_at}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${STATUS_BADGE[rec.status] || STATUS_BADGE.draft}`}>
                        {rec.status_label}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        disabled={openingId === rec.id}
                        onClick={() => handlePreview(rec)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                      >
                        <EyeIcon className="w-3.5 h-3.5" />
                        <span>{openingId === rec.id ? 'فتح...' : 'معاينة وطباعة'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            page={pag.page}
            totalPages={pag.totalPages}
            totalItems={pag.totalItems}
            perPage={pag.perPage}
            onPageChange={pag.setPage}
          />
          </>
        )}
      </div>
    </div>
  ) : (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedRecord(null);
              setSelectedSchema(null);
              setFormState(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
          >
            <ArrowRightIcon className="w-4 h-4" />
            <span>العودة للمعاملات</span>
          </button>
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
              نموذج {selectedRecord.form_code} {selectedRecord.approved_at ? `• تاريخ الاعتماد: ${selectedRecord.approved_at}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer"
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

      {selectedRecord.status === 'returned' && selectedRecord.review_notes && (
        <div className="no-print rounded-lg bg-[#FEF3C7] dark:bg-[#3B2F13] border border-[#F59E0B]/40 p-3 text-xs text-[#92400E] dark:text-[#FCD34D]">
          <div className="font-bold mb-0.5">ملاحظة مدير المدرسة للتعديل:</div>
          <div>{selectedRecord.review_notes}</div>
        </div>
      )}

      {selectedRecord.status === 'issued' && (
        <div className="no-print rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#1B5E4B]/30 p-3 text-xs text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center gap-2 font-semibold">
          <CheckBadgeIcon className="w-4 h-4 shrink-0" />
          <span>معتمدة نهائياً بتوقيع مدير المدرسة ({selectedRecord.approver_name}) والختم الرسمي — جاهزة للطباعة.</span>
        </div>
      )}

      <div className="h-[calc(100vh-13rem)]">
        <DynamicFormPreview
          schema={selectedSchema}
          formState={formState}
          approvalMeta={approvalMeta}
        />
      </div>
    </div>
  );
}
