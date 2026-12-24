import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useCallback, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import { COMMITTEE_TEMPLATES } from '../../../Components/PrincipalDashboard/PlanningGovernance/CouncilsCommittees/committeesData';
import CommitteeSelector from '../../../Components/PrincipalDashboard/PlanningGovernance/CouncilsCommittees/CommitteeSelector';
import SavedCommitteesList from '../../../Components/PrincipalDashboard/PlanningGovernance/CouncilsCommittees/SavedCommitteesList';
import CommitteeFormPanel from '../../../Components/PrincipalDashboard/PlanningGovernance/CouncilsCommittees/CommitteeFormPanel';
import CommitteePreviewPanel from '../../../Components/PrincipalDashboard/PlanningGovernance/CouncilsCommittees/CommitteePreviewPanel';
import { downloadCommitteeAsWord } from '../../../Components/PrincipalDashboard/PlanningGovernance/CouncilsCommittees/exportCommitteeWord';

const BASE_URL = '/principal/planning-governance/councils-committees';

function getHijriYear() {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic', { year: 'numeric' }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    return y ? `${y}هـ` : '1448هـ';
  } catch {
    return '1448هـ';
  }
}

export default function CouncilsCommittees() {
  const { props } = usePage();
  const user = props.auth?.user;
  const branding = props.auth?.branding;

  const buildInitialForm = useCallback(
    (tpl) => {
      const city = user?.school?.city;
      const principalName = user?.name || '';
      const members = (tpl?.defaultMembers || []).map((m) => ({
        ...m,
        name: m.jobTitle === 'مدير المدرسة' && principalName ? principalName : m.name,
      }));

      return {
        schoolName: user?.school?.name || 'اسم المدرسة هنا',
        regionName: city ? `بمنطقة ${city}` : 'بالمنطقة ..............',
        academicYear: getHijriYear(),
        principalName,
        members,
        duties: [...(tpl?.duties || [])],
      };
    },
    [user]
  );

  // View tabs: 'templates' | 'records'
  const [activeView, setActiveView] = useState('templates');

  // Split editor state
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [activeRecord, setActiveRecord] = useState(null);
  const [form, setForm] = useState(() => buildInitialForm(null));

  // Saved records & staff options (Axios)
  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({ all: 0, issued: 0, draft: 0 });
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [staffOptions, setStaffOptions] = useState([]);

  // Mutation states
  const [saving, setSaving] = useState(false);
  const [savingMode, setSavingMode] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchRecords = useCallback(async () => {
    setLoadingRecords(true);
    try {
      const res = await axios.get(BASE_URL, {
        params: {
          search: search || undefined,
          status: statusFilter || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setRecords(res.data.records || []);
      setCounts(res.data.counts || { all: 0, issued: 0, draft: 0 });
    } catch {
      showToast('تعذر تحميل سجل اللجان والفرق المحفوظة.', 'error');
    } finally {
      setLoadingRecords(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecords();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRecords]);

  useEffect(() => {
    axios
      .get(`${BASE_URL}/staff`, { headers: { Accept: 'application/json' } })
      .then((res) => setStaffOptions(res.data.staff || []))
      .catch(() => {});
  }, []);

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    setActiveRecord(null);
    setFormError('');
    setForm(buildInitialForm(tpl));
  };

  const handleOpenRecord = async (recordSummary) => {
    setOpeningId(recordSummary.id);
    setFormError('');
    try {
      const res = await axios.get(`${BASE_URL}/${recordSummary.id}`, {
        headers: { Accept: 'application/json' },
      });
      const rec = res.data.record;
      const tpl = COMMITTEE_TEMPLATES.find((t) => t.id === rec.template_key);
      if (!tpl) {
        showToast('لم يتم العثور على مسودة هذه اللجنة.', 'error');
        return;
      }
      setSelectedTemplate(tpl);
      setActiveRecord({ id: rec.id, status: rec.status });
      setForm({
        schoolName: rec.school_name || user?.school?.name || '',
        regionName: rec.region_name || '',
        academicYear: rec.academic_year || getHijriYear(),
        principalName: rec.principal_name || user?.name || '',
        members: rec.members || [],
        duties: rec.duties || [],
      });
    } catch {
      showToast('تعذر فتح سجل اللجنة.', 'error');
    } finally {
      setOpeningId(null);
    }
  };

  const handleSave = async (targetStatus) => {
    if (!selectedTemplate) return;

    setSaving(true);
    setSavingMode(targetStatus);
    setFormError('');

    const payload = {
      template_key: selectedTemplate.id,
      title: selectedTemplate.title,
      academic_year: String(form.academicYear || '').trim(),
      status: targetStatus,
      school_name: form.schoolName?.trim() || null,
      region_name: form.regionName?.trim() || null,
      principal_name: form.principalName?.trim() || null,
      members: form.members || [],
      duties: (form.duties || []).map((d) => d.trim()).filter(Boolean),
    };

    try {
      const res = activeRecord
        ? await axios.put(`${BASE_URL}/${activeRecord.id}`, payload)
        : await axios.post(BASE_URL, payload);

      const saved = res.data.record;
      setActiveRecord({ id: saved.id, status: saved.status });
      showToast(res.data.message || 'تم حفظ سجل اللجنة بنجاح.');
      fetchRecords();
    } catch (error) {
      const errors = error.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setFormError(firstError || 'يرجى التحقق من البيانات المدخلة.');
      } else {
        setFormError(error.response?.data?.message || 'حدث خطأ أثناء حفظ سجل اللجنة.');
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
      const res = await axios.delete(`${BASE_URL}/${recordSummary.id}`);
      showToast(res.data.message || 'تم حذف سجل اللجنة بنجاح.');
      fetchRecords();
    } catch {
      showToast('تعذر حذف سجل اللجنة.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetDefaults = () => {
    if (!selectedTemplate) return;
    setForm(buildInitialForm(selectedTemplate));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    if (!selectedTemplate) return;
    downloadCommitteeAsWord(selectedTemplate, form, branding);
  };

  return (
    <PrincipalLayout>
      {/* Toast */}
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

      {!selectedTemplate ? (
        <div className="space-y-5">
          {/* Top View Switcher */}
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
              <span className="material-symbols-outlined text-[17px]">diversity_3</span>
              <span>نماذج اللجان والفرق ({COMMITTEE_TEMPLATES.length})</span>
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
              <span>سجل اللجان المحفوظة</span>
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
          </div>

          {activeView === 'templates' ? (
            <CommitteeSelector
              templates={COMMITTEE_TEMPLATES}
              onSelect={handleSelectTemplate}
            />
          ) : (
            <SavedCommitteesList
              records={records}
              counts={counts}
              loading={loadingRecords}
              search={search}
              onSearchChange={setSearch}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              onOpenRecord={handleOpenRecord}
              onDeleteRecord={handleDeleteRecord}
              deletingId={deletingId}
              openingId={openingId}
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Split-Workspace Top Bar (hidden on print) */}
          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedTemplate(null);
                  setActiveRecord(null);
                  setFormError('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                <span>العودة</span>
              </button>
              <div>
                <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                  {selectedTemplate.title}
                </h1>
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                  أدخل أسماء أعضاء اللجنة لمعاينتها الفورية ثم احفظها في السجل أو اطبعها
                </p>
              </div>
            </div>
          </div>

          {/* 2-Column Split View: Form (Right) + Live A4 Preview (Left) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="no-print xl:col-span-5 xl:sticky xl:top-20">
              <CommitteeFormPanel
                template={selectedTemplate}
                form={form}
                onChange={setForm}
                onResetDefaults={handleResetDefaults}
                onSave={handleSave}
                saving={saving}
                savingMode={savingMode}
                activeRecord={activeRecord}
                formError={formError}
                staffOptions={staffOptions}
                onPrintPdf={handlePrintPdf}
                onDownloadWord={handleDownloadWord}
              />
            </div>

            <div className="xl:col-span-7 xl:h-[calc(100vh-11rem)]">
              <CommitteePreviewPanel
                template={selectedTemplate}
                form={form}
              />
            </div>
          </div>
        </div>
      )}
    </PrincipalLayout>
  );
}
