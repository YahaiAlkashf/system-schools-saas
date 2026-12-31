import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useCallback, useEffect, useMemo } from 'react';
import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import DynamicFormPanel from './DynamicFormPanel';
import DynamicFormPreview from './DynamicFormPreview';
import { downloadFormAsWord } from './exportFormWord';
import {
  buildInitialFormState,
  hydrateFormStateFromRecord,
  extractSubjectName,
} from './formHelpers';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function FormsWorkspace({
  pageTitle,
  pageSubtitle,
  department,
  section,
  schemas = [],
  disableAutoCustomFetch = false,
  onlyCustomRecords = false,
  apiBase = '/principal/forms',
  filterBySchemaKeys = false,
  submitForApprovalMode = false,
}) {
  const { props } = usePage();
  const user = props.auth?.user;
  const branding = props.auth?.branding;

  const [customSchemas, setCustomSchemas] = useState([]);
  const allSchemas = useMemo(() => {
    if (disableAutoCustomFetch) return schemas;
    return [...schemas, ...customSchemas];
  }, [schemas, customSchemas, disableAutoCustomFetch]);

  const [activeView, setActiveView] = useState('templates'); // 'templates' | 'records'
  const [selectedSchema, setSelectedSchema] = useState(null);
  const [activeRecord, setActiveRecord] = useState(null);
  const [formState, setFormState] = useState(null);

  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({ all: 0, issued: 0, draft: 0, pending_approval: 0, returned: 0 });
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formKeyFilter, setFormKeyFilter] = useState('');

  const [staffOptions, setStaffOptions] = useState([]);
  const [studentOptions, setStudentOptions] = useState([]);

  const [saving, setSaving] = useState(false);
  const [savingMode, setSavingMode] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const recordsPag = usePagination(records, 10);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const schemaKeysParam = useMemo(() => {
    if (!filterBySchemaKeys || !schemas.length) return undefined;
    return schemas.map((s) => s.key).join(',');
  }, [filterBySchemaKeys, schemas]);

  const fetchRecords = useCallback(async () => {
    setLoadingRecords(true);
    try {
      const res = await axios.get(`${apiBase}/records`, {
        params: {
          department: filterBySchemaKeys ? undefined : department || undefined,
          section: filterBySchemaKeys ? undefined : section || undefined,
          form_keys: schemaKeysParam,
          only_custom: onlyCustomRecords ? 1 : undefined,
          search: search || undefined,
          status: statusFilter || undefined,
          form_key: formKeyFilter || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setRecords(res.data.records || []);
      setCounts(res.data.counts || { all: 0, issued: 0, draft: 0, pending_approval: 0, returned: 0 });
    } catch {
      showToast('تعذر تحميل السجلات المحفوظة.', 'error');
    } finally {
      setLoadingRecords(false);
    }
  }, [apiBase, filterBySchemaKeys, schemaKeysParam, department, section, onlyCustomRecords, search, statusFilter, formKeyFilter, showToast]);

  useEffect(() => {
    if (disableAutoCustomFetch || !department || !section) return;
    axios
      .get('/principal/custom-forms', {
        params: { department, section, only_active: 1 },
        headers: { Accept: 'application/json' },
      })
      .then((res) => {
        setCustomSchemas(res.data.templates || []);
      })
      .catch(() => {});
  }, [department, section, disableAutoCustomFetch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecords();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRecords]);

  useEffect(() => {
    axios
      .get(`${apiBase}/people`, { headers: { Accept: 'application/json' } })
      .then((res) => {
        setStaffOptions(res.data.staff || []);
        setStudentOptions(res.data.students || []);
      })
      .catch(() => {});
  }, [apiBase]);

  const handleSelectSchema = (schema) => {
    setSelectedSchema(schema);
    setActiveRecord(null);
    setFormError('');
    setFormState(buildInitialFormState(schema, user, branding));
  };

  const handleOpenRecord = async (recordSummary) => {
    setOpeningId(recordSummary.id);
    setFormError('');
    try {
      const res = await axios.get(`${apiBase}/records/${recordSummary.id}`, {
        headers: { Accept: 'application/json' },
      });
      const rec = res.data.record;
      const schema = allSchemas.find(
        (s) =>
          s.key === rec.form_key ||
          (rec.custom_template_id && s.customTemplateId === rec.custom_template_id)
      );
      if (!schema) {
        showToast('لم يتم العثور على قالب هذه الاستمارة في هذا القسم.', 'error');
        return;
      }
      setSelectedSchema(schema);
      setActiveRecord({ id: rec.id, status: rec.status, review_notes: rec.review_notes || null });
      setFormState(hydrateFormStateFromRecord(schema, rec, user, branding));
    } catch {
      showToast('تعذر فتح السجل.', 'error');
    } finally {
      setOpeningId(null);
    }
  };

  const handleSave = async (targetStatus) => {
    if (!selectedSchema || !formState) return;

    setSaving(true);
    setSavingMode(targetStatus);
    setFormError('');

    const payload = {
      ...(selectedSchema.isCustom && selectedSchema.customTemplateId
        ? { custom_template_id: selectedSchema.customTemplateId }
        : { form_key: selectedSchema.key }),
      title: selectedSchema.title,
      status: targetStatus,
      academic_year: formState.headerMeta.academicYear || null,
      semester: formState.headerMeta.semester || null,
      record_date: formState.headerMeta.recordDate || null,
      subject_name: extractSubjectName(selectedSchema, formState) || null,
      header_meta: formState.headerMeta,
      payload: {
        fields: formState.fields,
        checkboxes: formState.checkboxes,
        checklists: formState.checklists,
        tables: formState.tables,
        textareas: formState.textareas,
        signatures: formState.signatures,
        signatureMeta: {
          includeIssuerSignature: Boolean(formState.signatureMeta?.includeIssuerSignature),
          useDefaultSignature: Boolean(formState.signatureMeta?.useDefaultSignature),
          issuerSignatureData: formState.signatureMeta?.issuerSignatureData || null,
          includeStamp: Boolean(formState.signatureMeta?.includeStamp),
          stampExplicitlyDisabled:
            !formState.signatureMeta?.includeStamp &&
            Boolean(branding?.has_stamp || branding?.stamp_data_uri || branding?.stamp_url),
        },
      },
    };

    try {
      const res = activeRecord
        ? await axios.put(`${apiBase}/records/${activeRecord.id}`, payload)
        : await axios.post(`${apiBase}/records`, payload);

      const saved = res.data.record;
      setActiveRecord({ id: saved.id, status: saved.status, review_notes: saved.review_notes || null });
      showToast(res.data.message || 'تم حفظ الاستمارة بنجاح.');
      fetchRecords();
    } catch (error) {
      const errors = error.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setFormError(firstError || 'يرجى التحقق من البيانات المدخلة.');
      } else {
        setFormError(error.response?.data?.message || 'حدث خطأ أثناء حفظ الاستمارة.');
      }
    } finally {
      setSaving(false);
      setSavingMode(null);
    }
  };

  const handleDeleteRecord = async (recordSummary) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف «${recordSummary.title}»؟`))) {
      return;
    }

    setDeletingId(recordSummary.id);
    try {
      const res = await axios.delete(`${apiBase}/records/${recordSummary.id}`);
      showToast(res.data.message || 'تم حذف السجل بنجاح.');
      fetchRecords();
    } catch {
      showToast('تعذر حذف السجل.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <div
          className={`no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">
            {toast.type === 'error' ? 'error' : 'check_circle'}
          </span>
          <span>{toast.message}</span>
        </div>
      )}

      {!selectedSchema ? (
        <div className="space-y-5">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">{pageTitle}</h1>
              {pageSubtitle && (
                <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">{pageSubtitle}</p>
              )}
            </div>
          </div>

          {/* View Switcher */}
          <div className="flex items-center gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
            <button
              type="button"
              onClick={() => setActiveView('templates')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeView === 'templates'
                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                  : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">description</span>
              <span>النماذج المتاحة ({allSchemas.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('records')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeView === 'records'
                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                  : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">inventory_2</span>
              <span>السجلات المحفوظة</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  activeView === 'records'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                }`}
              >
                {counts.all}
              </span>
            </button>

            {!disableAutoCustomFetch && (
              <Link
                href="/principal/custom-forms"
                className="mr-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-dashed border-[#1B5E4B] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-xs font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">post_add</span>
                <span>إضافة مسودة مخصصة</span>
              </Link>
            )}
          </div>

          {activeView === 'templates' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allSchemas.map((schema) => (
                <button
                  key={schema.key}
                  type="button"
                  onClick={() => handleSelectSchema(schema)}
                  className="text-right bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B] dark:hover:border-[#2D8A6E] rounded-lg p-4 transition-all group flex flex-col justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
                        <span className="material-symbols-outlined text-[20px]">
                          {schema.icon || 'assignment'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {schema.isCustom && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1F3A5F] dark:text-[#93C5FD] text-[10px] font-bold">
                            مسودة مخصصة
                          </span>
                        )}
                        {schema.isConfidential && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-[10px] font-bold">
                            <span className="material-symbols-outlined text-[12px]">lock</span>
                            <span>سري</span>
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-[#F3F5F7] dark:bg-[#252A30] text-[#4A5568] dark:text-[#CBD5E1] text-[10.5px] font-bold">
                          نموذج {schema.code}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] group-hover:text-[#1B5E4B] dark:group-hover:text-[#7AC7AE] leading-6">
                        {schema.title}
                      </h3>
                      {schema.subtitle && (
                        <p className="text-[11.5px] text-[#5A6577] dark:text-[#9AA3AF] mt-1 leading-5">
                          {schema.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#F0F2F5] dark:border-[#252A30] flex items-center justify-between text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">
                    <span>إنشاء وتعبئة النموذج</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Filters */}
              <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3 flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined text-[18px] text-[#7A869A] absolute right-2.5 top-1/2 -translate-y-1/2">
                    search
                  </span>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="ابحث بالعنوان، رقم النموذج، أو اسم المعلم / الطالب..."
                    className="w-full pr-9 pl-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B]"
                  />
                </div>

                <select
                  value={formKeyFilter}
                  onChange={(e) => setFormKeyFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4]"
                >
                  <option value="">كل النماذج</option>
                  {allSchemas.map((s) => (
                    <option key={s.key} value={s.key}>
                      ({s.code}) {s.title}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4]"
                >
                  <option value="">كل الحالات ({counts.all})</option>
                  <option value="issued">معتمد ({counts.issued || 0})</option>
                  {submitForApprovalMode && (
                    <>
                      <option value="pending_approval">بانتظار الاعتماد ({counts.pending_approval || 0})</option>
                      <option value="returned">مُعاد للتعديل ({counts.returned || 0})</option>
                    </>
                  )}
                  <option value="draft">مسودة ({counts.draft || 0})</option>
                </select>
              </div>

              {/* Records Table */}
              <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
                {loadingRecords ? (
                  <div className="p-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                    جاري تحميل السجلات...
                  </div>
                ) : records.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <span className="material-symbols-outlined text-[36px] text-[#9AA3AF]">folder_open</span>
                    <p className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                      لا توجد سجلات محفوظة في هذا القسم بعد.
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
                          <th className="py-2.5 px-3 font-semibold">المعني / الموضوع</th>
                          <th className="py-2.5 px-3 font-semibold">التاريخ</th>
                          <th className="py-2.5 px-3 font-semibold">الحالة</th>
                          <th className="py-2.5 px-3 font-semibold text-center">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                        {recordsPag.paginatedItems.map((rec) => (
                          <tr
                            key={rec.id}
                            className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C] transition-colors"
                          >
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded bg-[#EEF2F7] dark:bg-[#252A30] text-[#1F3A5F] dark:text-[#93C5FD] text-[11px] font-bold">
                                {rec.form_code}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
                              <div className="flex items-center gap-1.5">
                                {rec.is_confidential && (
                                  <span
                                    className="material-symbols-outlined text-[14px] text-[#B91C1C]"
                                    title="سري ومقيد"
                                  >
                                    lock
                                  </span>
                                )}
                                <span>{rec.title}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF]">
                              {rec.subject_name || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#9AA3AF] whitespace-nowrap">
                              {rec.record_date || rec.updated_at}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                                  rec.status === 'issued'
                                    ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                                    : rec.status === 'pending_approval'
                                      ? 'bg-[#EFF6FF] dark:bg-[#1E293B] text-[#1D4ED8] dark:text-[#93C5FD]'
                                      : rec.status === 'returned'
                                        ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5]'
                                        : 'bg-[#FEF3C7] dark:bg-[#3B2F13] text-[#B45309] dark:text-[#FCD34D]'
                                }`}
                              >
                                {rec.status_label}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={openingId === rec.id}
                                  onClick={() => handleOpenRecord(rec)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] dark:hover:bg-[#264239] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  <span className="material-symbols-outlined text-[14px]">edit_document</span>
                                  <span>{openingId === rec.id ? 'فتح...' : 'فتح'}</span>
                                </button>

                                {!(submitForApprovalMode && rec.status === 'issued') && (
                                  <button
                                    type="button"
                                    disabled={deletingId === rec.id}
                                    onClick={() => handleDeleteRecord(rec)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEE2E2] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                                  >
                                    <span className="material-symbols-outlined text-[14px]">delete</span>
                                  </button>
                                )}
                              </div>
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
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Split-Workspace Top Bar */}
          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSchema(null);
                  setActiveRecord(null);
                  setFormState(null);
                  setFormError('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                <span>العودة</span>
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    {selectedSchema.title}
                  </h1>
                  {selectedSchema.isConfidential && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-[10px] font-bold">
                      <span className="material-symbols-outlined text-[12px]">lock</span>
                      <span>سري ومقيد</span>
                    </span>
                  )}
                </div>
                {selectedSchema.subtitle && (
                  <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                    {selectedSchema.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 2-Column Split View */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="no-print xl:col-span-5 xl:sticky xl:top-20">
              <DynamicFormPanel
                schema={selectedSchema}
                formState={formState}
                onChange={setFormState}
                onResetDefaults={() => setFormState(buildInitialFormState(selectedSchema, user, branding))}
                onSave={handleSave}
                saving={saving}
                savingMode={savingMode}
                activeRecord={activeRecord}
                formError={formError}
                staffOptions={staffOptions}
                studentOptions={studentOptions}
                branding={branding}
                onPrintPdf={() => window.print()}
                onDownloadWord={() => downloadFormAsWord(selectedSchema, formState)}
                submitStatus={submitForApprovalMode ? 'pending_approval' : 'issued'}
                submitLabel={submitForApprovalMode ? 'رفع للاعتماد من المدير' : 'اعتماد وحفظ'}
                submitLoadingLabel={submitForApprovalMode ? 'جاري الرفع...' : 'جاري الاعتماد...'}
                submitIcon={submitForApprovalMode ? 'send' : 'verified'}
                isReadOnly={submitForApprovalMode && activeRecord?.status === 'issued'}
              />
            </div>

            <div className="xl:col-span-7 xl:h-[calc(100vh-11rem)]">
              <DynamicFormPreview schema={selectedSchema} formState={formState} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
