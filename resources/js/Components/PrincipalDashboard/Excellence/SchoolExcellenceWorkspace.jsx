import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  AcademicCapIcon,
  ArrowDownTrayIcon,
  CheckBadgeIcon,
  ClipboardDocumentCheckIcon,
  DocumentArrowUpIcon,
  FolderOpenIcon,
  LinkIcon,
  PlusIcon,
  PrinterIcon,
  SparklesIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';
import { ContentModalButton } from '../../Common/ContentDetailModal';

const MATURITY_BADGE = {
  initiating: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
  starting: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
  progressing: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800',
  excelling: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
};

const ACTION_STATUS_BADGE = {
  not_started: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  in_progress: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  overdue: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
};

export default function SchoolExcellenceWorkspace({
  schoolName = '',
  domains = [],
  maturityLevels = [],
  actionStatuses = [],
}) {
  const [activeTab, setActiveTab] = useState('indicators');
  const [academicYear, setAcademicYear] = useState('1447-1448');
  const [domainFilter, setDomainFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [summary, setSummary] = useState({
    overall_score: 0,
    overall_band: 'التهيئة',
    total_indicators: 0,
    total_evidences: 0,
    total_actions: 0,
    completed_actions: 0,
  });
  const [domainScores, setDomainScores] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [evidences, setEvidences] = useState([]);
  const [actions, setActions] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const indicatorsPag = usePagination(indicators, 10);
  const actionsPag = usePagination(actions, 10);

  // Modals
  const [showIndModal, setShowIndModal] = useState(false);
  const [savingInd, setSavingInd] = useState(false);
  const [indForm, setIndForm] = useState({
    domain: domains[0]?.value || 'school_administration',
    code: '',
    title: '',
    description: '',
    maturity_level: 'starting',
    score_pct: 65,
    target_pct: 90,
    owner_name: '',
  });

  const [showEvModal, setShowEvModal] = useState(false);
  const [savingEv, setSavingEv] = useState(false);
  const [evForm, setEvForm] = useState({
    indicator_id: '',
    title: '',
    description: '',
    evidence_date: new Date().toISOString().slice(0, 10),
    external_url: '',
    file: null,
  });

  const [showActionModal, setShowActionModal] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [actionForm, setActionForm] = useState({
    domain: domains[0]?.value || 'school_administration',
    indicator_id: '',
    action_title: '',
    gap_description: '',
    responsible_name: '',
    due_date: '',
    status: 'in_progress',
    progress_pct: 25,
    kpi_target: '',
  });

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/excellence/data', {
        params: {
          academic_year: academicYear,
          domain: domainFilter || undefined,
        },
      });
      setSummary(data.summary || {});
      setDomainScores(data.domain_scores || []);
      setIndicators(data.indicators || []);
      setEvidences(data.evidences || []);
      setActions(data.actions || []);
    } catch {
      showToast('تعذّر تحميل بيانات التميز المؤسسي.', 'error');
    } finally {
      setLoading(false);
    }
  }, [academicYear, domainFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const { data } = await axios.post('/principal/excellence/seed-defaults', {
        academic_year: academicYear,
      });
      showToast(data.message || 'تمت تهيئة مؤشرات ETEC بنجاح.');
      fetchData();
    } catch {
      showToast('تعذّر تهيئة المؤشرات المعيارية.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveIndicator = async (e) => {
    e.preventDefault();
    setSavingInd(true);
    try {
      const { data } = await axios.post('/principal/excellence/indicators', {
        ...indForm,
        academic_year: academicYear,
        score_pct: Number(indForm.score_pct),
        target_pct: Number(indForm.target_pct || 90),
      });
      showToast(data.message || 'تم إضافة المؤشر بنجاح.');
      setShowIndModal(false);
      setIndForm({
        domain: domains[0]?.value || 'school_administration',
        code: '',
        title: '',
        description: '',
        maturity_level: 'starting',
        score_pct: 65,
        target_pct: 90,
        owner_name: '',
      });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات المؤشر.', 'error');
    } finally {
      setSavingInd(false);
    }
  };

  const handleQuickUpdateIndicator = async (id, patch) => {
    try {
      await axios.put(`/principal/excellence/indicators/${id}`, patch);
      fetchData();
    } catch {
      showToast('تعذّر تحديث المؤشر.', 'error');
    }
  };

  const handleDeleteIndicator = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذا المؤشر؟'))) return;
    try {
      await axios.delete(`/principal/excellence/indicators/${id}`);
      showToast('تم حذف المؤشر بنجاح.');
      fetchData();
    } catch {
      showToast('تعذّر حذف المؤشر.', 'error');
    }
  };

  const handleSaveEvidence = async (e) => {
    e.preventDefault();
    setSavingEv(true);
    try {
      const fd = new FormData();
      fd.append('indicator_id', evForm.indicator_id);
      fd.append('title', evForm.title);
      if (evForm.description) fd.append('description', evForm.description);
      if (evForm.evidence_date) fd.append('evidence_date', evForm.evidence_date);
      if (evForm.external_url) fd.append('external_url', evForm.external_url);
      if (evForm.file) fd.append('file', evForm.file);

      const { data } = await axios.post('/principal/excellence/evidences', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast(data.message || 'تم حفظ الشاهد الرقمي.');
      setShowEvModal(false);
      setEvForm({
        indicator_id: '',
        title: '',
        description: '',
        evidence_date: new Date().toISOString().slice(0, 10),
        external_url: '',
        file: null,
      });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الشاهد والملف المرفق.', 'error');
    } finally {
      setSavingEv(false);
    }
  };

  const handleDeleteEvidence = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذا الشاهد الرقمي؟'))) return;
    try {
      await axios.delete(`/principal/excellence/evidences/${id}`);
      showToast('تم حذف الشاهد الرقمي.');
      fetchData();
    } catch {
      showToast('تعذّر حذف الشاهد.', 'error');
    }
  };

  const handleSaveAction = async (e) => {
    e.preventDefault();
    setSavingAction(true);
    try {
      const { data } = await axios.post('/principal/excellence/actions', {
        ...actionForm,
        academic_year: academicYear,
        indicator_id: actionForm.indicator_id ? Number(actionForm.indicator_id) : null,
        progress_pct: Number(actionForm.progress_pct || 0),
      });
      showToast(data.message || 'تم إضافة إجراء التحسين بنجاح.');
      setShowActionModal(false);
      setActionForm({
        domain: domains[0]?.value || 'school_administration',
        indicator_id: '',
        action_title: '',
        gap_description: '',
        responsible_name: '',
        due_date: '',
        status: 'in_progress',
        progress_pct: 25,
        kpi_target: '',
      });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات إجراء التحسين.', 'error');
    } finally {
      setSavingAction(false);
    }
  };

  const handleQuickUpdateAction = async (id, patch) => {
    try {
      await axios.put(`/principal/excellence/actions/${id}`, patch);
      fetchData();
    } catch {
      showToast('تعذّر تحديث إجراء التحسين.', 'error');
    }
  };

  const handleDeleteAction = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف إجراء التحسين؟'))) return;
    try {
      await axios.delete(`/principal/excellence/actions/${id}`);
      showToast('تم حذف إجراء التحسين.');
      fetchData();
    } catch {
      showToast('تعذّر حذف إجراء التحسين.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            التميز المؤسسي والتقويم الذاتي (ETEC) وحقيبة الشواهد
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — قياس مجالات هيئة تقويم التعليم الأربعة، توثيق الشواهد الرقمية، ومتابعة خطة التحسين المدرسي.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
          >
            <option value="1447-1448">العام 1447-1448</option>
            <option value="1446-1447">العام 1446-1447</option>
            <option value="1448-1449">العام 1448-1449</option>
          </select>

          <button
            type="button"
            onClick={handleSeedDefaults}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1B5E4B] text-[#1B5E4B] dark:border-[#7AC7AE] dark:text-[#7AC7AE] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-xs font-semibold transition disabled:opacity-60"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>{seeding ? 'جاري التهيئة...' : 'تهيئة مؤشرات ETEC (52)'}</span>
          </button>

          <a
            href="/principal/excellence/export"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]"
          >
            <ArrowDownTrayIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>تصدير CSV</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]"
          >
            <PrinterIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>طباعة ملف الإنجاز</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${
            feedback.kind === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-900/30 dark:border-rose-800 dark:text-rose-200'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Overall Excellence Index + 4 Domain Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-1 rounded-xl bg-gradient-to-br from-[#1B5E4B] to-[#124234] text-white p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-100">مؤشر التميز العام</span>
            <CheckBadgeIcon className="w-6 h-6 text-emerald-200" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-extrabold tabular-nums">{summary.overall_score || 0}%</div>
            <div className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold">
              مستوى: {summary.overall_band || 'التهيئة'}
            </div>
          </div>
          <div className="text-[11px] text-emerald-100 flex items-center justify-between border-t border-white/15 pt-2">
            <span>{summary.total_indicators || 0} مؤشر</span>
            <span>{summary.total_evidences || 0} شاهد</span>
          </div>
        </div>

        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {domainScores.map((d) => (
            <div
              key={d.domain}
              className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">{d.label}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                  {d.maturity_band}
                </span>
              </div>
              <div className="text-2xl font-extrabold text-[#1A202C] dark:text-[#ECEFF4] tabular-nums">
                {d.avg_score}%
              </div>
              <div className="w-full h-2 rounded-full bg-[#E2E6EC] dark:bg-[#2B3036] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E]"
                  style={{ width: `${Math.min(100, d.avg_score)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#5A6577] dark:text-[#9AA3AF] tabular-nums">
                <span>{d.indicators_count} مؤشرات</span>
                <span>{d.evidences_count} شواهد</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Workspace Tabs */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036] print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('indicators')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'indicators'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              <AcademicCapIcon className="w-4 h-4" />
              <span>مؤشرات التقويم الذاتي ({indicators.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('evidences')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'evidences'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              <FolderOpenIcon className="w-4 h-4" />
              <span>حقيبة الشواهد الرقمية ({evidences.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('actions')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === 'actions'
                  ? 'bg-[#1B5E4B] text-white'
                  : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
              }`}
            >
              <ClipboardDocumentCheckIcon className="w-4 h-4" />
              <span>خطة التحسين المدرسي ({actions.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'indicators' && (
              <button
                type="button"
                onClick={() => setShowIndModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
              >
                <PlusIcon className="w-4 h-4" />
                <span>إضافة مؤشر</span>
              </button>
            )}
            {activeTab === 'evidences' && (
              <button
                type="button"
                onClick={() => setShowEvModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
              >
                <DocumentArrowUpIcon className="w-4 h-4" />
                <span>رفع شاهد رقمي</span>
              </button>
            )}
            {activeTab === 'actions' && (
              <button
                type="button"
                onClick={() => setShowActionModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
              >
                <PlusIcon className="w-4 h-4" />
                <span>إجراء تحسين جديد</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab 1: Indicators */}
        {activeTab === 'indicators' && (
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3 print:hidden">
              <select
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs text-[#1A202C] dark:text-[#ECEFF4] px-3 py-2"
              >
                <option value="">جميع المجالات الأربعة (ETEC)</option>
                {domains.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                    <th className="py-2.5 px-3 font-bold">الرمز</th>
                    <th className="py-2.5 px-3 font-bold">المجال والمؤشر</th>
                    <th className="py-2.5 px-3 font-bold">المسؤول</th>
                    <th className="py-2.5 px-3 font-bold">مستوى الأداء</th>
                    <th className="py-2.5 px-3 font-bold">التقييم (%)</th>
                    <th className="py-2.5 px-3 font-bold">الشواهد</th>
                    <th className="py-2.5 px-3 font-bold text-center print:hidden">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#5A6577]">جاري تحميل المؤشرات...</td>
                    </tr>
                  ) : indicators.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[#5A6577] space-y-2">
                        <div>لا توجد مؤشرات مسجلة بعد لهذا العام الدراسي.</div>
                        <button
                          type="button"
                          onClick={handleSeedDefaults}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold"
                        >
                          <SparklesIcon className="w-4 h-4" />
                          <span>تهيئة المؤشرات الـ 52 المعيارية الآن</span>
                        </button>
                      </td>
                    </tr>
                  ) : (
                    indicatorsPag.paginatedItems.map((ind) => (
                      <tr key={ind.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272D]">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{ind.code}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{ind.title}</div>
                          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{ind.domain_label}</div>
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1]">{ind.owner_name || '—'}</td>
                        <td className="py-2.5 px-3">
                          <select
                            value={ind.maturity_level}
                            onChange={(e) => {
                              const level = maturityLevels.find((m) => m.value === e.target.value);
                              handleQuickUpdateIndicator(ind.id, {
                                maturity_level: e.target.value,
                                score_pct: level ? level.default_score : ind.score_pct,
                              });
                            }}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border cursor-pointer print:hidden ${MATURITY_BADGE[ind.maturity_level] || ''}`}
                          >
                            {maturityLevels.map((m) => (
                              <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                          </select>
                          <span className="hidden print:inline">{ind.maturity_label}</span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              defaultValue={ind.score_pct}
                              onBlur={(e) => {
                                const val = Math.max(0, Math.min(100, Number(e.target.value || 0)));
                                if (val !== ind.score_pct) {
                                  handleQuickUpdateIndicator(ind.id, { score_pct: val });
                                }
                              }}
                              className="w-16 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] px-2 py-1 text-xs font-mono font-bold text-center print:hidden"
                            />
                            <span className="font-mono font-bold tabular-nums">{ind.score_pct}%</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-bold tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">
                          {ind.evidences_count}
                        </td>
                        <td className="py-2.5 px-3 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => handleDeleteIndicator(ind.id)}
                            className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                            title="حذف المؤشر"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={indicatorsPag.page}
              totalPages={indicatorsPag.totalPages}
              totalItems={indicatorsPag.totalItems}
              perPage={indicatorsPag.perPage}
              onPageChange={indicatorsPag.setPage}
            />
          </div>
        )}

        {/* Tab 2: Evidences */}
        {activeTab === 'evidences' && (
          <div className="p-5">
            {evidences.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                لا توجد شواهد رقمية مرفقة في الحقيبة بعد.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {evidences.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE] font-mono text-[11px] font-bold">
                          {ev.indicator_code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvidence(ev.id)}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded-md print:hidden"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{ev.title}</h3>
                      <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">{ev.indicator_title}</div>
                      {ev.description && <p className="text-xs text-[#4A5568] dark:text-[#CBD5E1] pt-1">{ev.description}</p>}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036] text-[11px]">
                      <span className="text-[#5A6577] tabular-nums">{ev.evidence_date}</span>
                      <div className="flex items-center gap-2">
                        {ev.file_url && (
                          <a
                            href={ev.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline"
                          >
                            <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                            <span>الملف</span>
                          </a>
                        )}
                        {ev.external_url && (
                          <a
                            href={ev.external_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-sky-600 dark:text-sky-400 hover:underline"
                          >
                            <LinkIcon className="w-3.5 h-3.5" />
                            <span>رابط</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Improvement Actions */}
        {activeTab === 'actions' && (
          <div className="p-5">
            {actions.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                لم يتم إضافة إجراءات في خطة التحسين المدرسي بعد.
              </div>
            ) : (
              <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                      <th className="py-2.5 px-3 font-bold">المجال</th>
                      <th className="py-2.5 px-3 font-bold">إجراء التحسين / الفجوة</th>
                      <th className="py-2.5 px-3 font-bold">المسؤول</th>
                      <th className="py-2.5 px-3 font-bold">تاريخ الإنجاز</th>
                      <th className="py-2.5 px-3 font-bold">الإنجاز (%)</th>
                      <th className="py-2.5 px-3 font-bold">الحالة</th>
                      <th className="py-2.5 px-3 font-bold text-center print:hidden">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {actionsPag.paginatedItems.map((a) => (
                      <tr key={a.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272D]">
                        <td className="py-2.5 px-3 font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">{a.domain_label}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{a.action_title}</div>
                          {a.gap_description && (
                            <div className="mt-1">
                              <ContentModalButton
                                label="عرض الإجراء"
                                title={a.action_title || 'تفاصيل إجراء التحسين'}
                                subtitle={a.domain_label}
                                content={a.gap_description}
                                metadata={[
                                  { label: 'المجال', value: a.domain_label },
                                  { label: 'المسؤول', value: a.responsible_name },
                                  { label: 'تاريخ الإنجاز', value: a.due_date },
                                  { label: 'الحالة', value: a.status_label },
                                ]}
                              />
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[#4A5568] dark:text-[#CBD5E1]">{a.responsible_name || '—'}</td>
                        <td className="py-2.5 px-3 tabular-nums text-[#4A5568] dark:text-[#CBD5E1]">{a.due_date || '—'}</td>
                        <td className="py-2.5 px-3 font-mono font-bold tabular-nums">{a.progress_pct}%</td>
                        <td className="py-2.5 px-3">
                          <select
                            value={a.status}
                            onChange={(e) =>
                              handleQuickUpdateAction(a.id, {
                                status: e.target.value,
                                progress_pct: e.target.value === 'completed' ? 100 : a.progress_pct,
                              })
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border cursor-pointer print:hidden ${ACTION_STATUS_BADGE[a.status] || ''}`}
                          >
                            {actionStatuses.map((s) => (
                              <option key={s.value} value={s.value}>{s.label}</option>
                            ))}
                          </select>
                          <span className="hidden print:inline">{a.status_label}</span>
                        </td>
                        <td className="py-2.5 px-3 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => handleDeleteAction(a.id)}
                            className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={actionsPag.page}
                totalPages={actionsPag.totalPages}
                totalItems={actionsPag.totalItems}
                perPage={actionsPag.perPage}
                onPageChange={actionsPag.setPage}
              />
              </>
            )}
          </div>
        )}
      </div>

      {/* Modal 1: Add Indicator */}
      {showIndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">إضافة مؤشر تقويم ذاتي</h3>
              <button type="button" onClick={() => setShowIndModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveIndicator} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">المجال (ETEC) *</label>
                  <select
                    required
                    value={indForm.domain}
                    onChange={(e) => setIndForm({ ...indForm, domain: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  >
                    {domains.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">رمز المؤشر *</label>
                  <input
                    type="text"
                    required
                    value={indForm.code}
                    onChange={(e) => setIndForm({ ...indForm, code: e.target.value })}
                    placeholder="مثال: 1-4-1"
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">عنوان المؤشر *</label>
                  <input
                    type="text"
                    required
                    value={indForm.title}
                    onChange={(e) => setIndForm({ ...indForm, title: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">مستوى الأداء *</label>
                  <select
                    value={indForm.maturity_level}
                    onChange={(e) => setIndForm({ ...indForm, maturity_level: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  >
                    {maturityLevels.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">التقييم الحالي (%) *</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={indForm.score_pct}
                    onChange={(e) => setIndForm({ ...indForm, score_pct: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">المسؤول عن المؤشر</label>
                  <input
                    type="text"
                    value={indForm.owner_name}
                    onChange={(e) => setIndForm({ ...indForm, owner_name: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowIndModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={savingInd} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {savingInd ? 'جاري الحفظ...' : 'حفظ المؤشر'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Upload Evidence */}
      {showEvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">إرفاق شاهد رقمي جديد</h3>
              <button type="button" onClick={() => setShowEvModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveEvidence} className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">المؤشر المرتبط *</label>
                <select
                  required
                  value={evForm.indicator_id}
                  onChange={(e) => setEvForm({ ...evForm, indicator_id: e.target.value })}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                >
                  <option value="">— اختر المؤشر —</option>
                  {indicators.map((ind) => (
                    <option key={ind.id} value={ind.id}>{ind.code} — {ind.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">عنوان الشاهد *</label>
                <input
                  type="text"
                  required
                  value={evForm.title}
                  onChange={(e) => setEvForm({ ...evForm, title: e.target.value })}
                  placeholder="مثال: محضر اجتماع لجنة التميز وخطة التحسين"
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">تاريخ الشاهد</label>
                  <input
                    type="date"
                    value={evForm.evidence_date}
                    onChange={(e) => setEvForm({ ...evForm, evidence_date: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">رابط خارجي (اختياري)</label>
                  <input
                    type="url"
                    value={evForm.external_url}
                    onChange={(e) => setEvForm({ ...evForm, external_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">ملف مرفق (PDF / صور / Word — حد أقصى 5MB)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xlsx"
                  onChange={(e) => setEvForm({ ...evForm, file: e.target.files?.[0] || null })}
                  className="w-full text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">وصف مختصر</label>
                <textarea
                  rows={2}
                  value={evForm.description}
                  onChange={(e) => setEvForm({ ...evForm, description: e.target.value })}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowEvModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={savingEv} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {savingEv ? 'جاري الرفع...' : 'حفظ الشاهد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Add Improvement Action */}
      {showActionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">إضافة إجراء في خطة التحسين</h3>
              <button type="button" onClick={() => setShowActionModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveAction} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">المجال *</label>
                  <select
                    required
                    value={actionForm.domain}
                    onChange={(e) => setActionForm({ ...actionForm, domain: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  >
                    {domains.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الحالة *</label>
                  <select
                    required
                    value={actionForm.status}
                    onChange={(e) => setActionForm({ ...actionForm, status: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  >
                    {actionStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">عنوان إجراء التحسين *</label>
                  <input
                    type="text"
                    required
                    value={actionForm.action_title}
                    onChange={(e) => setActionForm({ ...actionForm, action_title: e.target.value })}
                    placeholder="مثال: تنفيذ اختبارات محاكية أسبوعية لرفع نواتج نافس"
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">المسؤول عن التنفيذ</label>
                  <input
                    type="text"
                    value={actionForm.responsible_name}
                    onChange={(e) => setActionForm({ ...actionForm, responsible_name: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">تاريخ الإنجاز المستهدف</label>
                  <input
                    type="date"
                    value={actionForm.due_date}
                    onChange={(e) => setActionForm({ ...actionForm, due_date: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">وصف الفجوة / مبررات التحسين</label>
                <textarea
                  rows={2}
                  value={actionForm.gap_description}
                  onChange={(e) => setActionForm({ ...actionForm, gap_description: e.target.value })}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowActionModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={savingAction} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {savingAction ? 'جاري الحفظ...' : 'حفظ الإجراء'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
