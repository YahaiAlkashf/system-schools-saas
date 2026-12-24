import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useCallback, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import { ASSIGNMENT_TEMPLATES } from '../../../Components/PrincipalDashboard/TaskAssignments/templatesData';
import TemplateSelector from '../../../Components/PrincipalDashboard/TaskAssignments/TemplateSelector';
import SavedAssignmentsList from '../../../Components/PrincipalDashboard/TaskAssignments/SavedAssignmentsList';
import AssignmentFormPanel from '../../../Components/PrincipalDashboard/TaskAssignments/AssignmentFormPanel';
import AssignmentPreviewPanel from '../../../Components/PrincipalDashboard/TaskAssignments/AssignmentPreviewPanel';
import { downloadAssignmentAsWord } from '../../../Components/PrincipalDashboard/TaskAssignments/exportWord';

function getTodayHijriDefaults() {
  const now = new Date();
  let day = '';
  let hijriDate = '';
  let academicYear = '1447';

  try {
    day = new Intl.DateTimeFormat('ar-SA', { weekday: 'long' }).format(now);
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);

    const y = parts.find((p) => p.type === 'year')?.value || '1447';
    const m = parts.find((p) => p.type === 'month')?.value || '01';
    const d = parts.find((p) => p.type === 'day')?.value || '01';
    hijriDate = `${y}/${m}/${d}`;
    academicYear = y;
  } catch {
    day = 'الأحد';
    hijriDate = '1447/01/01';
    academicYear = '1447';
  }

  return { day, hijriDate, academicYear };
}

export default function TaskAssignmentsIndex() {
  const { props } = usePage();
  const user = props.auth?.user;
  const branding = props.auth?.branding;

  const buildInitialForm = useCallback(
    (template) => {
      const { day, hijriDate, academicYear } = getTodayHijriDefaults();
      const city = user?.school?.city;
      return {
        assigneeName: '',
        civilId: '',
        schoolName: user?.school?.name || 'اسم المدرسة هنا',
        regionName: city ? `بمنطقة ${city}` : 'بمنطقة الرياض',
        principalName: user?.name || '',
        day,
        hijriDate,
        academicYear,
        duration: template?.defaultDuration || 'عام دراسي',
      };
    },
    [user]
  );

  // View state: 'templates' | 'records'
  const [activeView, setActiveView] = useState('templates');

  // Split-editor state
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [activeRecord, setActiveRecord] = useState(null);
  const [form, setForm] = useState(() => buildInitialForm(null));

  // Saved records state (Axios)
  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({ all: 0, draft: 0, issued: 0 });
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [recordsSearch, setRecordsSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [staffOptions, setStaffOptions] = useState([]);

  // Mutation states
  const [saving, setSaving] = useState(false);
  const [savingMode, setSavingMode] = useState(null);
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
      const response = await axios.get('/principal/task-assignments', {
        params: {
          search: recordsSearch || undefined,
          status: statusFilter || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setRecords(response.data.records || []);
      setCounts(response.data.counts || { all: 0, draft: 0, issued: 0 });
    } catch {
      showToast('تعذر تحميل سجل التكليفات المحفوظة.', 'error');
    } finally {
      setLoadingRecords(false);
    }
  }, [recordsSearch, statusFilter, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecords();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchRecords]);

  useEffect(() => {
    axios
      .get('/principal/task-assignments/staff', { headers: { Accept: 'application/json' } })
      .then((res) => setStaffOptions(res.data.staff || []))
      .catch(() => {});
  }, []);

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    setActiveRecord(null);
    setFormError('');
    setForm(buildInitialForm(tpl));
  };

  const handleOpenRecord = (record) => {
    const tpl = ASSIGNMENT_TEMPLATES.find((t) => t.id === record.template_key);
    if (!tpl) {
      showToast('لم يتم العثور على مسودة هذا التكليف.', 'error');
      return;
    }

    setSelectedTemplate(tpl);
    setActiveRecord({ id: record.id, status: record.status });
    setFormError('');
    setForm({
      assigneeName: record.assignee_name || '',
      civilId: record.national_id || '',
      schoolName: record.school_name || user?.school?.name || '',
      regionName: record.region_name || '',
      principalName: record.principal_name || user?.name || '',
      day: record.issue_day || '',
      hijriDate: record.issue_date || '',
      academicYear: record.academic_year || '',
      duration: record.duration || tpl.defaultDuration || 'عام دراسي',
    });
  };

  const handleSave = async (targetStatus) => {
    if (!selectedTemplate) return;

    setSaving(true);
    setSavingMode(targetStatus);
    setFormError('');

    const payloadData = {
      template_key: selectedTemplate.id,
      status: targetStatus,
      assignee_name: form.assigneeName.trim() || null,
      national_id: form.civilId.trim() || null,
      issue_day: form.day.trim() || null,
      issue_date: form.hijriDate.trim() || null,
      academic_year: form.academicYear.trim() || null,
      duration: form.duration.trim() || null,
      region_name: form.regionName.trim() || null,
      school_name: form.schoolName.trim() || null,
      principal_name: form.principalName.trim() || null,
      payload: {
        template_title: selectedTemplate.title,
        template_category: selectedTemplate.category,
      },
    };

    try {
      const response = activeRecord
        ? await axios.put(`/principal/task-assignments/${activeRecord.id}`, payloadData)
        : await axios.post('/principal/task-assignments', payloadData);

      const saved = response.data.record;
      setActiveRecord({ id: saved.id, status: saved.status });
      showToast(response.data.message || 'تم حفظ التكليف بنجاح.');
      fetchRecords();
    } catch (error) {
      const errors = error.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setFormError(firstError || 'يرجى التحقق من البيانات المدخلة.');
      } else {
        setFormError(error.response?.data?.message || 'حدث خطأ أثناء حفظ التكليف.');
      }
    } finally {
      setSaving(false);
      setSavingMode(null);
    }
  };

  const handleDeleteRecord = async (record) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذا التكليف من السجل؟'))) {
      return;
    }

    setDeletingId(record.id);
    try {
      const response = await axios.delete(`/principal/task-assignments/${record.id}`);
      showToast(response.data.message || 'تم حذف سجل التكليف بنجاح.');
      fetchRecords();
    } catch {
      showToast('تعذر حذف سجل التكليف.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetDefaults = () => {
    setForm((prev) => ({
      ...buildInitialForm(selectedTemplate),
      assigneeName: prev.assigneeName,
      civilId: prev.civilId,
    }));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    if (!selectedTemplate) return;
    downloadAssignmentAsWord(selectedTemplate, form, branding);
  };

  return (
    <PrincipalLayout>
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
              <span className="material-symbols-outlined text-[17px]">description</span>
              <span>نماذج التكليف ({ASSIGNMENT_TEMPLATES.length})</span>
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
              <span>سجل التكليفات المحفوظة</span>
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
            <TemplateSelector
              templates={ASSIGNMENT_TEMPLATES}
              onSelect={handleSelectTemplate}
            />
          ) : (
            <SavedAssignmentsList
              records={records}
              counts={counts}
              templates={ASSIGNMENT_TEMPLATES}
              loading={loadingRecords}
              search={recordsSearch}
              onSearchChange={setRecordsSearch}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              onOpenRecord={handleOpenRecord}
              onDeleteRecord={handleDeleteRecord}
              deletingId={deletingId}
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
                  أدخل البيانات في النموذج لمعاينتها الفورية ثم احفظها في السجل أو اطبعها
                </p>
              </div>
            </div>
          </div>

          {/* 2-Column Split View: Form (Right) + Live A4 Preview (Left) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="no-print xl:col-span-5 xl:sticky xl:top-20">
              <AssignmentFormPanel
                template={selectedTemplate}
                form={form}
                onChange={setForm}
                onResetDefaults={handleResetDefaults}
                onPrintPdf={handlePrintPdf}
                onDownloadWord={handleDownloadWord}
                onSave={handleSave}
                saving={saving}
                savingMode={savingMode}
                activeRecord={activeRecord}
                formError={formError}
                staffOptions={staffOptions}
              />
            </div>

            <div className="xl:col-span-7 xl:h-[calc(100vh-11rem)]">
              <AssignmentPreviewPanel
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
