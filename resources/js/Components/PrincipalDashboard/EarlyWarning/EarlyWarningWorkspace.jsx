import { useCallback, useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import {
  BellAlertIcon,
  HeartIcon,
  PaperAirplaneIcon,
  PlusIcon,
  ShieldExclamationIcon,
  SparklesIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

const RISK_BADGE = {
  low: 'bg-sky-50 text-sky-700 border-sky-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  critical: 'bg-rose-100 text-rose-800 border-rose-300',
};

export default function EarlyWarningWorkspace({
  schoolName = '',
  students = [],
  categories = [],
  riskLevels = [],
  statuses = [],
}) {
  const [stats, setStats] = useState({ total_alerts: 0, open_alerts: 0, high_critical: 0, health_alerts: 0, resolved: 0 });
  const [warnings, setWarnings] = useState([]);
  const [riskFilter, setRiskFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [scanning, setScanning] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    student_id: '',
    student_name: '',
    classroom_name: '',
    parent_phone: '',
    category: categories[0]?.value || 'absence_late',
    risk_level: 'high',
    indicator_details: '',
    intervention_plan: '',
  });

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchData = useCallback(async () => {
    try {
      const { data } = await axios.get('/principal/early-warning/data', {
        params: {
          risk_level: riskFilter || undefined,
          category: categoryFilter || undefined,
        },
      });
      setStats(data.stats || {});
      setWarnings(data.warnings || []);
    } catch {
      showToast('تعذّر تحميل بيانات الإنذار المبكر.', 'error');
    }
  }, [riskFilter, categoryFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAutoScan = async () => {
    setScanning(true);
    try {
      const { data } = await axios.post('/principal/early-warning/auto-scan');
      showToast(data.message);
      fetchData();
    } catch {
      showToast('تعذّر تشغيل المسح التلقائي.', 'error');
    } finally {
      setScanning(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/early-warning', {
        ...form,
        student_id: form.student_id ? Number(form.student_id) : null,
      });
      showToast(data.message);
      setForm({ student_id: '', student_name: '', classroom_name: '', parent_phone: '', category: categories[0]?.value || 'absence_late', risk_level: 'high', indicator_details: '', intervention_plan: '' });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات التنبيه.', 'error');
    }
  };

  const handleNotifyParent = async (id) => {
    try {
      const { data } = await axios.post(`/principal/early-warning/${id}/notify`);
      showToast(data.message);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذّر إرسال تنبيه الواتساب.', 'error');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`/principal/early-warning/${id}`, { status });
      fetchData();
    } catch {
      showToast('تعذّر تحديث الحالة.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            نظام «نَبِّهْ AI» للإنذار المبكر والانضباط التعليمي
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — رصد الطلاب المعرضين للخطر (غياب، تحصيل، سلوك، وحالات العيادة الصحية)، متابعة التدخل، وإشعار ولي الأمر عبر واتساب GOWA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/principal/student-care?tab=health"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 text-xs font-bold"
          >
            <HeartIcon className="w-4 h-4" />
            <span>العيادة الصحية</span>
          </Link>
          <button
            type="button"
            onClick={handleAutoScan}
            disabled={scanning}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold disabled:opacity-60"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>{scanning ? 'جاري الفحص...' : 'مسح تلقائي (الاختبارات والعيادة)'}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">إجمالي التنبيهات</div>
          <div className="mt-1 text-xl font-bold tabular-nums">{stats.total_alerts}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">تنبيهات مفتوحة</div>
          <div className="mt-1 text-xl font-bold text-amber-600 tabular-nums">{stats.open_alerts}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">خطر مرتفع / حرج</div>
          <div className="mt-1 text-xl font-bold text-rose-600 tabular-nums">{stats.high_critical}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">حالات تمت معالجتها</div>
          <div className="mt-1 text-xl font-bold text-emerald-600 tabular-nums">{stats.resolved}</div>
        </div>
      </div>

      {/* Add Alert Form */}
      <form onSubmit={handleSave} className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B]">
          <ShieldExclamationIcon className="w-4 h-4" />
          <span>تسجيل حالة إنذار مبكر جديدة</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            onChange={(e) => {
              const st = students.find((s) => String(s.id) === e.target.value);
              if (st) {
                setForm((prev) => ({
                  ...prev,
                  student_id: String(st.id),
                  student_name: st.name,
                  classroom_name: `${st.grade || ''} ${st.classroom || ''}`.trim(),
                  parent_phone: st.parent_phone || prev.parent_phone,
                }));
              }
            }}
            className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]"
          >
            <option value="">— اختر طالباً —</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input type="text" required placeholder="اسم الطالب *" value={form.student_name} onChange={(e) => setForm({ ...form, student_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <input type="text" placeholder="جوال ولي الأمر (لإشعار واتساب)" value={form.parent_phone} onChange={(e) => setForm({ ...form, parent_phone: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#14171A]" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]">
            {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select value={form.risk_level} onChange={(e) => setForm({ ...form, risk_level: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]">
            {riskLevels.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <input type="text" required placeholder="تفاصيل المؤشر المرصود *" value={form.indicator_details} onChange={(e) => setForm({ ...form, indicator_details: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
            <PlusIcon className="w-4 h-4" />
            <span>فتح تنبيه إنذار مبكر</span>
          </button>
        </div>
      </form>

      {/* Alerts List */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold flex items-center gap-1.5">
            <BellAlertIcon className="w-4 h-4 text-rose-600" />
            <span>رادار الحالات المرصودة ({warnings.length})</span>
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded-lg border px-3 py-1.5 text-xs bg-white dark:bg-[#14171A]">
              <option value="">جميع التصنيفات</option>
              {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)} className="rounded-lg border px-3 py-1.5 text-xs bg-white dark:bg-[#14171A]">
              <option value="">جميع مستويات الخطر</option>
              {riskLevels.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {warnings.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#5A6577]">لا توجد تنبيهات إنذار مبكر حالياً.</div>
          ) : (
            warnings.map((w) => (
              <div key={w.id} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm">{w.student_name}</span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${RISK_BADGE[w.risk_level] || ''}`}>{w.risk_label}</span>
                    <span className="text-[11px] text-[#5A6577]">{w.category_label}</span>
                    {(w.health_record_id || w.category === 'health_concern') && (
                      <Link
                        href="/principal/student-care?tab=health"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[10px] font-bold hover:underline"
                      >
                        <HeartIcon className="w-3 h-3" />
                        <span>سجل العيادة الصحية</span>
                      </Link>
                    )}
                  </div>
                  <div className="text-[#1A202C] dark:text-[#ECEFF4]">{w.indicator_details}</div>
                  {w.intervention_plan && (
                    <div className="text-[11px] text-[#4A5568] dark:text-[#9AA3AF]">
                      <strong>خطة التدخل / الإجراء:</strong> {w.intervention_plan}
                    </div>
                  )}
                  {w.parent_notified_at && (
                    <div className="text-[11px] text-emerald-700 font-semibold">تم إشعار ولي الأمر بالواتساب: {w.parent_notified_at}</div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select value={w.status} onChange={(e) => handleStatusChange(w.id, e.target.value)} className="rounded-lg border px-2.5 py-1.5 text-xs bg-white dark:bg-[#1C2024]">
                    {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  {w.parent_phone && (
                    <button
                      type="button"
                      onClick={() => handleNotifyParent(w.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-[11px] font-bold"
                    >
                      <PaperAirplaneIcon className="w-3.5 h-3.5" />
                      <span>إشعار ولي الأمر</span>
                    </button>
                  )}
                  <button type="button" onClick={async () => { if (!(await confirmDialog('هل أنت متأكد من حذف تنبيه الإنذار المبكر هذا؟'))) return; await axios.delete(`/principal/early-warning/${w.id}`); fetchData(); }} className="text-rose-600 p-1">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
