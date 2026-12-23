import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useCallback, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import { buildDefaultOperationalPlan } from '../../../Components/PrincipalDashboard/PlanningGovernance/OperationalPlan/defaultPlanData';
import PlansTable from '../../../Components/PrincipalDashboard/PlanningGovernance/OperationalPlan/PlansTable';
import PlanFormPanel from '../../../Components/PrincipalDashboard/PlanningGovernance/OperationalPlan/PlanFormPanel';
import PlanPreviewPanel from '../../../Components/PrincipalDashboard/PlanningGovernance/OperationalPlan/PlanPreviewPanel';
import { downloadOperationalPlanAsWord } from '../../../Components/PrincipalDashboard/PlanningGovernance/OperationalPlan/exportOperationalPlanWord';

const BASE_URL = '/principal/planning-governance/operational-plan';

export default function OperationalPlan() {
  const { props } = usePage();
  const user = props.auth?.user;

  // Saved plans list state (Axios)
  const [plans, setPlans] = useState([]);
  const [counts, setCounts] = useState({ all: 0, approved: 0, draft: 0 });
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [staffOptions, setStaffOptions] = useState([]);

  // Active editor state
  const [editingPlan, setEditingPlan] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingMode, setSavingMode] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [syncingTeachers, setSyncingTeachers] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchPlans = useCallback(async () => {
    setLoadingPlans(true);
    try {
      const res = await axios.get(BASE_URL, {
        params: {
          search: search || undefined,
          status: statusFilter || undefined,
        },
        headers: { Accept: 'application/json' },
      });
      setPlans(res.data.plans || []);
      setCounts(res.data.counts || { all: 0, approved: 0, draft: 0 });
    } catch {
      showToast('تعذر تحميل سجل الخطط التشغيلية.', 'error');
    } finally {
      setLoadingPlans(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPlans();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchPlans]);

  useEffect(() => {
    axios
      .get(`${BASE_URL}/staff`, { headers: { Accept: 'application/json' } })
      .then((res) => setStaffOptions(res.data.staff || []))
      .catch(() => {});
  }, []);

  const handleCreateNew = async () => {
    const freshPlan = buildDefaultOperationalPlan(user, '1448');
    setFormError('');

    try {
      const res = await axios.get(`${BASE_URL}/defaults`, {
        headers: { Accept: 'application/json' },
      });
      const schoolTeachers = res.data.teachers || [];
      if (schoolTeachers.length > 0) {
        freshPlan.teachers = schoolTeachers;
        freshPlan.schoolInfo.teachersCount = String(res.data.teachersCount ?? schoolTeachers.length);
      }
      if (res.data.studentsCount > 0) {
        freshPlan.schoolInfo.studentsCount = String(res.data.studentsCount);
      }
    } catch {
      // Fallback gracefully to default template if defaults endpoint fails
    }

    setEditingPlan(freshPlan);
  };

  const handleSyncTeachers = async () => {
    if (!editingPlan) return;
    setSyncingTeachers(true);
    try {
      const res = await axios.get(`${BASE_URL}/defaults`, {
        headers: { Accept: 'application/json' },
      });
      const schoolTeachers = res.data.teachers || [];
      setEditingPlan((prev) => ({
        ...prev,
        teachers: schoolTeachers,
        schoolInfo: {
          ...prev.schoolInfo,
          teachersCount: String(schoolTeachers.length),
        },
      }));
      showToast(`تم جلب ${schoolTeachers.length} معلماً من سجل منسوبي المدرسة.`);
    } catch {
      showToast('تعذر جلب قائمة المعلمين من منسوبي المدرسة.', 'error');
    } finally {
      setSyncingTeachers(false);
    }
  };

  const handleEditPlan = async (planSummary) => {
    setOpeningId(planSummary.id);
    setFormError('');
    try {
      const res = await axios.get(`${BASE_URL}/${planSummary.id}`, {
        headers: { Accept: 'application/json' },
      });
      setEditingPlan(res.data.plan);
    } catch {
      showToast('تعذر فتح الخطة التشغيلية.', 'error');
    } finally {
      setOpeningId(null);
    }
  };

  const handleDuplicatePlan = async (planSummary) => {
    setOpeningId(planSummary.id);
    setFormError('');
    try {
      const res = await axios.get(`${BASE_URL}/${planSummary.id}`, {
        headers: { Accept: 'application/json' },
      });
      const source = res.data.plan;
      const nextYear = String((parseInt(source.academicYear, 10) || 1448) + 1);
      setEditingPlan({
        ...source,
        id: null,
        academicYear: nextYear,
        title: `الخطة التشغيلية للعام الدراسي ${nextYear}هـ`,
        status: 'draft',
      });
      showToast(`تم نسخ الخطة كمسودة جديدة للعام ${nextYear}هـ — اضغط حفظ لتثبيتها.`);
    } catch {
      showToast('تعذر نسخ الخطة التشغيلية.', 'error');
    } finally {
      setOpeningId(null);
    }
  };

  const handleDeletePlan = async (planSummary) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف «${planSummary.title}»؟`))) {
      return;
    }

    setDeletingId(planSummary.id);
    try {
      const res = await axios.delete(`${BASE_URL}/${planSummary.id}`);
      showToast(res.data.message || 'تم حذف الخطة التشغيلية بنجاح.');
      fetchPlans();
    } catch {
      showToast('تعذر حذف الخطة التشغيلية.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSavePlan = async (targetStatus) => {
    if (!editingPlan) return;

    setSaving(true);
    setSavingMode(targetStatus);
    setFormError('');

    const payload = {
      academic_year: String(editingPlan.academicYear || '').trim(),
      title: String(editingPlan.title || '').trim(),
      status: targetStatus,
      school_info: editingPlan.schoolInfo,
      general_data: editingPlan.generalData,
      admin_staff: editingPlan.adminStaff,
      teachers: editingPlan.teachers,
      identity: editingPlan.identity,
      committee: editingPlan.committee,
      swot: editingPlan.swot,
      goals: editingPlan.goals,
    };

    try {
      const res = editingPlan.id
        ? await axios.put(`${BASE_URL}/${editingPlan.id}`, payload)
        : await axios.post(BASE_URL, payload);

      setEditingPlan(res.data.plan);
      showToast(res.data.message || 'تم حفظ الخطة التشغيلية بنجاح.');
      fetchPlans();
    } catch (error) {
      const errors = error.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setFormError(firstError || 'يرجى التحقق من البيانات المدخلة.');
      } else {
        setFormError(error.response?.data?.message || 'حدث خطأ أثناء حفظ الخطة التشغيلية.');
      }
    } finally {
      setSaving(false);
      setSavingMode(null);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    if (!editingPlan) return;
    downloadOperationalPlanAsWord(editingPlan);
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

      {!editingPlan ? (
        <PlansTable
          plans={plans}
          counts={counts}
          loading={loadingPlans}
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onCreateNew={handleCreateNew}
          onEditPlan={handleEditPlan}
          onDuplicatePlan={handleDuplicatePlan}
          onDeletePlan={handleDeletePlan}
          deletingId={deletingId}
          openingId={openingId}
        />
      ) : (
        <div className="space-y-4">
          {/* Split-Workspace Top Bar (hidden on print) */}
          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingPlan(null);
                  setFormError('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                <span>كل الخطط التشغيلية</span>
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    {editingPlan.title || 'خطة تشغيلية جديدة'}
                  </h1>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      editingPlan.status === 'approved'
                        ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                        : 'bg-[#FEF3C7] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D]'
                    }`}
                  >
                    {editingPlan.status === 'approved' ? 'معتمدة' : 'مسودة'}
                  </span>
                </div>
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                  عدّل بيانات الخطة والمحاور والبرامج لمعاينتها الفورية ثم احفظها أو اطبعها
                </p>
              </div>
            </div>
          </div>

          {/* 2-Column Split View: Form (Right) + Live A4 Preview (Left) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="no-print xl:col-span-5 xl:sticky xl:top-20">
              <PlanFormPanel
                plan={editingPlan}
                onChange={setEditingPlan}
                onSave={handleSavePlan}
                saving={saving}
                savingMode={savingMode}
                formError={formError}
                onSyncTeachers={handleSyncTeachers}
                syncingTeachers={syncingTeachers}
                staffOptions={staffOptions}
                onPrintPdf={handlePrintPdf}
                onDownloadWord={handleDownloadWord}
              />
            </div>

            <div className="xl:col-span-7 xl:h-[calc(100vh-11rem)]">
              <PlanPreviewPanel plan={editingPlan} />
            </div>
          </div>
        </div>
      )}
    </PrincipalLayout>
  );
}
