import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  ArrowDownTrayIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  PlusIcon,
  PrinterIcon,
  Squares2X2Icon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import SchoolSubjectsCard from './SchoolSubjectsCard';
import SubjectAutocompleteInput from './SubjectAutocompleteInput';

const DEFAULT_WEEKS = [
  { week_no: 1, topic: '', objective: '', completed: false },
  { week_no: 2, topic: '', objective: '', completed: false },
  { week_no: 3, topic: '', objective: '', completed: false },
];

export default function CurriculumPortalWorkspace({ schoolName = '', tracks = [] }) {
  const [plans, setPlans] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats] = useState({ total_plans: 0, total_weeks: 0, avg_completion: 0, tracks_covered: 0 });
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState('');
  const [termFilter, setTermFilter] = useState('');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    term: 'الفصل الأول',
    education_track: tracks[0]?.value || 'public',
    stage: 'المرحلة الثانوية',
    grade_name: '',
    subject_name: '',
    teacher_name: '',
    weeks: DEFAULT_WEEKS,
    notes: '',
  });

  const [activePlan, setActivePlan] = useState(null);

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/curriculum-portal/records', {
        params: {
          education_track: trackFilter || undefined,
          term: termFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setPlans(data.plans || []);
      setStats(data.stats || {});
      if (Array.isArray(data.subjects)) {
        setSubjects(data.subjects);
      }
    } catch {
      showToast('تعذّر تحميل الخطط الفصلية.', 'error');
    } finally {
      setLoading(false);
    }
  }, [trackFilter, termFilter, search]);

  useEffect(() => {
    const t = setTimeout(fetchPlans, 200);
    return () => clearTimeout(t);
  }, [fetchPlans]);

  const handleAddSubject = async ({ name, code }) => {
    try {
      const { data } = await axios.post('/principal/curriculum-portal/subjects', { name, code });
      showToast(data.message || 'تمت إضافة المادة بنجاح.');
      if (data.subject) {
        setSubjects((prev) =>
          [...prev, data.subject].sort((a, b) => a.name.localeCompare(b.name, 'ar'))
        );
      }
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذّر إضافة المادة.', 'error');
      return false;
    }
  };

  const handleDeleteSubject = async (subject) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف المادة «${subject.name}» من قائمة مواد المدرسة؟`))) return;
    try {
      await axios.delete(`/principal/curriculum-portal/subjects/${subject.id}`);
      setSubjects((prev) => prev.filter((s) => s.id !== subject.id));
      showToast('تم حذف المادة من القائمة.');
    } catch {
      showToast('تعذّر حذف المادة.', 'error');
    }
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.post('/principal/curriculum-portal', form);
      showToast(data.message || 'تم حفظ الخطة الفصلية بنجاح.');
      setShowModal(false);
      setForm({
        term: 'الفصل الأول',
        education_track: tracks[0]?.value || 'public',
        stage: 'المرحلة الثانوية',
        grade_name: '',
        subject_name: '',
        teacher_name: '',
        weeks: DEFAULT_WEEKS.map((w) => ({ ...w })),
        notes: '',
      });
      fetchPlans();
    } catch (err) {
      showToast(err.response?.data?.message || 'يرجى التحقق من جميع الحقول وتوزيع الأسابيع.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleWeekCompleted = async (plan, weekIdx) => {
    const updatedWeeks = (plan.weeks || []).map((w, i) =>
      i === weekIdx ? { ...w, completed: !w.completed } : w
    );
    try {
      await axios.put(`/principal/curriculum-portal/${plan.id}`, { weeks: updatedWeeks });
      if (activePlan?.id === plan.id) {
        const done = updatedWeeks.filter((w) => w.completed).length;
        setActivePlan({
          ...plan,
          weeks: updatedWeeks,
          completion_pct: Math.round((done / updatedWeeks.length) * 100),
        });
      }
      fetchPlans();
    } catch {
      showToast('تعذّر تحديث حالة الأسبوع.', 'error');
    }
  };

  const handleDeletePlan = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذه الخطة الفصلية؟'))) return;
    try {
      await axios.delete(`/principal/curriculum-portal/${id}`);
      showToast('تم حذف الخطة بنجاح.');
      if (activePlan?.id === id) setActivePlan(null);
      fetchPlans();
    } catch {
      showToast('تعذّر حذف الخطة.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            بوابة المناهج والخطط الفصلية وتوزيع الأسابيع
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — إدارة الخطط الفصلية للمسارات (حكومي / أهلي / عالمي) ومتابعة نسب إنجاز المقررات أسبوعياً.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/principal/curriculum-portal/export"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4]"
          >
            <ArrowDownTrayIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <span>تصدير CSV</span>
          </a>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
          >
            <PlusIcon className="w-4 h-4" />
            <span>خطة مقرر جديدة</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <span>إجمالي الخطط الفصلية</span>
            <BookOpenIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{stats.total_plans || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <span>الأسابيع الموزعة</span>
            <CalendarDaysIcon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{stats.total_weeks || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <span>متوسط إنجاز المناهج</span>
            <CheckCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">{stats.avg_completion || 0}%</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
            <span>المسارات المغطاة</span>
            <Squares2X2Icon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{stats.tracks_covered || 0}</div>
        </div>
      </div>

      <SchoolSubjectsCard
        subjects={subjects}
        onAddSubject={handleAddSubject}
        onDeleteSubject={handleDeleteSubject}
      />

      {/* Filters & Cards */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالمقرر، الصف، أو المعلم..."
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
          />
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
          >
            <option value="">جميع المسارات التعليمية</option>
            {tracks.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select
            value={termFilter}
            onChange={(e) => setTermFilter(e.target.value)}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
          >
            <option value="">جميع الفصول الدراسية</option>
            <option value="الفصل الأول">الفصل الأول</option>
            <option value="الفصل الثاني">الفصل الثاني</option>
            <option value="الفصل الثالث">الفصل الثالث</option>
          </select>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-[#5A6577]">جاري تحميل الخطط...</div>
        ) : plans.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#5A6577] space-y-2">
            <div>لا توجد خطط فصلية بعد. اضغط «خطة مقرر جديدة» لإضافة أول خطة.</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                      {plan.education_track_label} • {plan.term}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeletePlan(plan.id)}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded-md"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{plan.subject_name}</h3>
                  <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                    {plan.stage} — {plan.grade_name} {plan.teacher_name ? `• المعلم: ${plan.teacher_name}` : ''}
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>نسبة الإنجاز</span>
                      <span className="tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">{plan.completion_pct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E2E6EC] dark:bg-[#2B3036] overflow-hidden">
                      <div className="h-full rounded-full bg-[#1B5E4B] dark:bg-[#2D8A6E]" style={{ width: `${plan.completion_pct}%` }} />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePlan(plan)}
                  className="w-full py-2 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold hover:opacity-85"
                >
                  عرض وتحديث توزيع الأسابيع ({plan.weeks?.length || 0})
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Plan Drawer / Printable Modal */}
      {activePlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-2xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] print:hidden">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                توزيع أسابيع مقرر: {activePlan.subject_name}
              </h3>
              <button type="button" onClick={() => setActivePlan(null)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="text-center border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
                <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{schoolName}</div>
                <div className="text-base font-extrabold text-[#1A202C] dark:text-[#ECEFF4] mt-1">
                  {activePlan.subject_name} — {activePlan.grade_name}
                </div>
                <div className="text-xs text-[#5A6577] mt-1">
                  {activePlan.education_track_label} • {activePlan.term} • نسبة الإنجاز: {activePlan.completion_pct}%
                </div>
              </div>

              <div className="space-y-2">
                {(activePlan.weeks || []).map((w, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(w.completed)}
                      onChange={() => toggleWeekCompleted(activePlan, idx)}
                      className="mt-1 rounded border-[#D4DAE2] text-[#1B5E4B] focus:ring-[#1B5E4B] print:hidden"
                    />
                    <div className="flex-1 text-xs">
                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                        الأسبوع {w.week_no}: {w.topic}
                      </div>
                      {w.objective && <div className="text-[11px] text-[#5A6577] mt-0.5">{w.objective}</div>}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${w.completed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      {w.completed ? 'مُنجز' : 'قيد التنفيذ'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036] print:hidden">
                <button type="button" onClick={() => setActivePlan(null)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إغلاق</button>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  <PrinterIcon className="w-4 h-4" />
                  <span>طباعة الخطة A4</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Plan */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto print:hidden">
          <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">إنشاء خطة فصلية لمقرر</h3>
              <button type="button" onClick={() => setShowModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSavePlan} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">اسم المقرر *</label>
                  <SubjectAutocompleteInput
                    required
                    value={form.subject_name}
                    onChange={(val) => setForm((prev) => ({ ...prev, subject_name: val }))}
                    subjects={subjects}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الصف الدراسي *</label>
                  <input type="text" required value={form.grade_name} onChange={(e) => setForm({ ...form, grade_name: e.target.value })} placeholder="مثال: ثاني ثانوي" className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">المسار التعليمي *</label>
                  <select value={form.education_track} onChange={(e) => setForm({ ...form, education_track: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2">
                    {tracks.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الفصل الدراسي *</label>
                  <select value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2">
                    <option value="الفصل الأول">الفصل الأول</option>
                    <option value="الفصل الثاني">الفصل الثاني</option>
                    <option value="الفصل الثالث">الفصل الثالث</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">المرحلة *</label>
                  <input type="text" required value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">المعلم</label>
                  <input type="text" value={form.teacher_name} onChange={(e) => setForm({ ...form, teacher_name: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">توزيع الأسابيع الدراسية</span>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({
                      ...prev,
                      weeks: [...prev.weeks, { week_no: prev.weeks.length + 1, topic: '', objective: '', completed: false }],
                    }))}
                    className="text-xs font-bold text-[#1B5E4B] hover:underline"
                  >
                    + إضافة أسبوع
                  </button>
                </div>

                {form.weeks.map((w, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A]">
                    <input
                      type="number"
                      min="1"
                      required
                      value={w.week_no}
                      onChange={(e) => setForm((prev) => ({
                        ...prev,
                        weeks: prev.weeks.map((row, i) => (i === idx ? { ...row, week_no: Number(e.target.value) } : row)),
                      }))}
                      className="sm:col-span-2 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2 py-1.5 font-mono"
                    />
                    <input
                      type="text"
                      required
                      placeholder="موضوع الدرس"
                      value={w.topic}
                      onChange={(e) => setForm((prev) => ({
                        ...prev,
                        weeks: prev.weeks.map((row, i) => (i === idx ? { ...row, topic: e.target.value } : row)),
                      }))}
                      className="sm:col-span-5 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                    />
                    <input
                      type="text"
                      placeholder="ناتج التعلم / الهدف"
                      value={w.objective}
                      onChange={(e) => setForm((prev) => ({
                        ...prev,
                        weeks: prev.weeks.map((row, i) => (i === idx ? { ...row, objective: e.target.value } : row)),
                      }))}
                      className="sm:col-span-5 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {saving ? 'جاري الحفظ...' : 'حفظ الخطة الفصلية'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
