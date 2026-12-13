import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  AcademicCapIcon,
  HeartIcon,
  PlusIcon,
  PrinterIcon,
  SparklesIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export default function StudentCareWorkspace({
  schoolName = '',
  principalName = '',
  students = [],
  severities = [],
  iepStatuses = [],
}) {
  const [activeTab, setActiveTab] = useState('volunteers');
  const [summary, setSummary] = useState({
    total_volunteer_hours: 0,
    completed_40h_students: 0,
    health_cases: 0,
    critical_health_cases: 0,
    active_ieps: 0,
  });
  const [volunteers, setVolunteers] = useState([]);
  const [healthRecords, setHealthRecords] = useState([]);
  const [iepPlans, setIepPlans] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [certPreview, setCertPreview] = useState(null);

  // Forms
  const [volForm, setVolForm] = useState({
    student_id: '',
    student_name: '',
    classroom_name: '',
    activity_title: '',
    organization_name: 'إدارة المدرسة',
    hours: 4,
    activity_date: new Date().toISOString().slice(0, 10),
  });

  const [healthForm, setHealthForm] = useState({
    student_id: '',
    student_name: '',
    classroom_name: '',
    condition_name: '',
    severity: 'moderate',
    emergency_protocol: '',
    emergency_phone: '',
  });

  const [iepForm, setIepForm] = useState({
    student_id: '',
    student_name: '',
    classroom_name: '',
    support_category: 'صعوبات تعلم',
    individual_goals: '',
    accommodations: '',
    specialist_name: '',
    progress_pct: 40,
    status: 'active',
  });

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchData = useCallback(async () => {
    try {
      const { data } = await axios.get('/principal/student-care/data');
      setSummary(data.summary || {});
      setVolunteers(data.volunteers || []);
      setHealthRecords(data.health_records || []);
      setIepPlans(data.iep_plans || []);
    } catch {
      showToast('تعذّر تحميل بيانات الرعاية الطلابية.', 'error');
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const pickStudent = (setter, id) => {
    const st = students.find((s) => String(s.id) === String(id));
    if (st) {
      setter((prev) => ({
        ...prev,
        student_id: String(st.id),
        student_name: st.name,
        classroom_name: `${st.grade || ''} ${st.classroom || ''}`.trim(),
        ...(prev.emergency_phone !== undefined ? { emergency_phone: st.parent_phone || prev.emergency_phone } : {}),
      }));
    }
  };

  const handleSaveVol = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/student-care/volunteers', {
        ...volForm,
        student_id: volForm.student_id ? Number(volForm.student_id) : null,
        hours: Number(volForm.hours),
      });
      showToast(data.message);
      setVolForm({ student_id: '', student_name: '', classroom_name: '', activity_title: '', organization_name: 'إدارة المدرسة', hours: 4, activity_date: new Date().toISOString().slice(0, 10) });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات التطوع.', 'error');
    }
  };

  const handleSaveHealth = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/student-care/health', {
        ...healthForm,
        student_id: healthForm.student_id ? Number(healthForm.student_id) : null,
      });
      showToast(data.message);
      setHealthForm({ student_id: '', student_name: '', classroom_name: '', condition_name: '', severity: 'moderate', emergency_protocol: '', emergency_phone: '' });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الحالة الصحية.', 'error');
    }
  };

  const handleSaveIep = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/student-care/ieps', {
        ...iepForm,
        student_id: iepForm.student_id ? Number(iepForm.student_id) : null,
        progress_pct: Number(iepForm.progress_pct || 0),
      });
      showToast(data.message);
      setIepForm({ student_id: '', student_name: '', classroom_name: '', support_category: 'صعوبات تعلم', individual_goals: '', accommodations: '', specialist_name: '', progress_pct: 40, status: 'active' });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الخطة الفردية.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
          بوابة الرعاية الطلابية التخصصية (التطوع 40 ساعة • العيادة الصحية • التربية الخاصة IEP)
        </h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
          {schoolName} — متابعة ساعات التطوع المعتمدة للتخرج، السجل الصحي المزمن بالعيادة، والخطط التربوية الفردية لطلاب الدمج.
        </p>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">إجمالي ساعات التطوع</div>
          <div className="mt-1 text-xl font-bold text-[#1B5E4B] tabular-nums">{summary.total_volunteer_hours} ساعة</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">طلاب أتمّوا 40 ساعة</div>
          <div className="mt-1 text-xl font-bold text-emerald-600 tabular-nums">{summary.completed_40h_students}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">حالات العيادة الصحية</div>
          <div className="mt-1 text-xl font-bold text-rose-600 tabular-nums">{summary.health_cases} ({summary.critical_health_cases} عالية/حرجة)</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577]">خطط التربية الخاصة (IEP)</div>
          <div className="mt-1 text-xl font-bold text-sky-600 tabular-nums">{summary.active_ieps}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden print:hidden">
        <div className="flex flex-wrap gap-2 px-5 py-3 border-b">
          {[
            { id: 'volunteers', label: `سجل التطوع (40 ساعة) (${volunteers.length})`, icon: SparklesIcon },
            { id: 'health', label: `العيادة والحالات الصحية (${healthRecords.length})`, icon: HeartIcon },
            { id: 'iep', label: `التربية الخاصة (IEP) (${iepPlans.length})`, icon: AcademicCapIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold ${activeTab === tab.id ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] hover:bg-[#F3F5F7]'}`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Volunteers 40h */}
        {activeTab === 'volunteers' && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleSaveVol} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select onChange={(e) => pickStudent(setVolForm, e.target.value)} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  <option value="">— اختر طالباً —</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <input type="text" required placeholder="اسم الطالب *" value={volForm.student_name} onChange={(e) => setVolForm({ ...volForm, student_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" required placeholder="عنوان المبادرة التطوعية *" value={volForm.activity_title} onChange={(e) => setVolForm({ ...volForm, activity_title: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="number" min="1" max="100" required placeholder="عدد الساعات *" value={volForm.hours} onChange={(e) => setVolForm({ ...volForm, hours: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#1C2024]" />
                <input type="date" required value={volForm.activity_date} onChange={(e) => setVolForm({ ...volForm, activity_date: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
                  <PlusIcon className="w-4 h-4" />
                  <span>توثيق الساعات التطوعية</span>
                </button>
              </div>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] border-y text-[#5A6577]">
                    <th className="py-2 px-3">الطالب</th>
                    <th className="py-2 px-3">المبادرة التطوعية</th>
                    <th className="py-2 px-3">الساعات</th>
                    <th className="py-2 px-3">التراكمي / 40</th>
                    <th className="py-2 px-3">التاريخ</th>
                    <th className="py-2 px-3 text-center">شهادة / حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {volunteers.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2 px-3 font-bold">{v.student_name}</td>
                      <td className="py-2 px-3">{v.activity_title}</td>
                      <td className="py-2 px-3 font-mono font-bold text-[#1B5E4B]">{v.hours} س</td>
                      <td className="py-2 px-3 font-mono font-bold">{v.student_total_hours} / 40</td>
                      <td className="py-2 px-3 tabular-nums">{v.activity_date}</td>
                      <td className="py-2 px-3 text-center">
                        <div className="flex justify-center gap-2">
                          <button type="button" onClick={() => setCertPreview(v)} className="px-2 py-1 rounded bg-[#EEF5F2] text-[#1B5E4B] font-bold text-[11px]">شهادة</button>
                          <button type="button" onClick={async () => { await axios.delete(`/principal/student-care/volunteers/${v.id}`); fetchData(); }} className="text-rose-600"><TrashIcon className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: School Clinic & Health */}
        {activeTab === 'health' && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleSaveHealth} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select onChange={(e) => pickStudent(setHealthForm, e.target.value)} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  <option value="">— اختر طالباً —</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <input type="text" required placeholder="اسم الطالب *" value={healthForm.student_name} onChange={(e) => setHealthForm({ ...healthForm, student_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" required placeholder="الحالة الصحية (ربو، سكري، حساسية...) *" value={healthForm.condition_name} onChange={(e) => setHealthForm({ ...healthForm, condition_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <select value={healthForm.severity} onChange={(e) => setHealthForm({ ...healthForm, severity: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  {severities.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <input type="text" placeholder="جوال الطوارئ (ولي الأمر)" value={healthForm.emergency_phone} onChange={(e) => setHealthForm({ ...healthForm, emergency_phone: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#1C2024]" />
                <input type="text" placeholder="الإجراء الإسعافي السريع" value={healthForm.emergency_protocol} onChange={(e) => setHealthForm({ ...healthForm, emergency_protocol: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">+ حفظ في سجل العيادة</button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {healthRecords.map((h) => (
                <div key={h.id} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] flex justify-between items-start gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-sm">{h.student_name} — <span className="text-rose-700">{h.condition_name}</span></div>
                    <div>الخطورة: <strong>{h.severity_label}</strong> {h.emergency_phone ? `• طوارئ: ${h.emergency_phone}` : ''}</div>
                    {h.emergency_protocol && <div className="text-[#5A6577]">الإجراء الإسعافي: {h.emergency_protocol}</div>}
                  </div>
                  <button type="button" onClick={async () => { await axios.delete(`/principal/student-care/health/${h.id}`); fetchData(); }} className="text-rose-600"><TrashIcon className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Special Education IEP */}
        {activeTab === 'iep' && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleSaveIep} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select onChange={(e) => pickStudent(setIepForm, e.target.value)} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  <option value="">— اختر طالباً —</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <input type="text" required placeholder="اسم الطالب *" value={iepForm.student_name} onChange={(e) => setIepForm({ ...iepForm, student_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" required placeholder="فئة الدعم (صعوبات تعلم، فرط حركة...) *" value={iepForm.support_category} onChange={(e) => setIepForm({ ...iepForm, support_category: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" placeholder="معلم التربية الخاصة" value={iepForm.specialist_name} onChange={(e) => setIepForm({ ...iepForm, specialist_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <select value={iepForm.status} onChange={(e) => setIepForm({ ...iepForm, status: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  {iepStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <input type="number" min="0" max="100" value={iepForm.progress_pct} onChange={(e) => setIepForm({ ...iepForm, progress_pct: e.target.value })} placeholder="نسبة الإنجاز %" className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#1C2024]" />
              </div>
              <textarea rows={2} required placeholder="الأهداف التربوية الفردية (IEP) *" value={iepForm.individual_goals} onChange={(e) => setIepForm({ ...iepForm, individual_goals: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">+ حفظ الخطة الفردية (IEP)</button>
            </form>

            <div className="space-y-3">
              {iepPlans.map((p) => (
                <div key={p.id} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] flex justify-between items-start gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-sm">{p.student_name} — <span className="text-[#1B5E4B]">{p.support_category}</span> ({p.progress_pct}%)</div>
                    <div className="text-[#4A5568]">{p.individual_goals}</div>
                    <div className="text-[11px] text-[#5A6577]">الحالة: {p.status_label} {p.specialist_name ? `• الأخصائي: ${p.specialist_name}` : ''}</div>
                  </div>
                  <button type="button" onClick={async () => { await axios.delete(`/principal/student-care/ieps/${p.id}`); fetchData(); }} className="text-rose-600"><TrashIcon className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Printable Volunteer Certificate */}
      {certPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white text-[#1A202C] shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center px-5 py-3 border-b print:hidden">
              <h3 className="text-sm font-bold">شهادة عمل تطوعي معتمدة</h3>
              <button type="button" onClick={() => setCertPreview(null)}><XMarkIcon className="w-5 h-5" /></button>
            </div>
            <div className="p-8">
              <div className="border-4 border-double border-[#1B5E4B] rounded-xl p-6 text-center space-y-3">
                <div className="text-xs font-bold text-[#1B5E4B]">{schoolName}</div>
                <h2 className="text-xl font-extrabold">شهادة إنجاز ساعات تطوعية (مسار 40 ساعة)</h2>
                <p className="text-xs">تشهد إدارة المدرسة بأن الطالب:</p>
                <div className="text-lg font-extrabold text-[#1B5E4B]">{certPreview.student_name}</div>
                <p className="text-xs leading-relaxed">
                  قد أتم <strong>{certPreview.hours} ساعات تطوعية</strong> في مبادرة: <strong>«{certPreview.activity_title}»</strong>
                  <br />
                  بتاريخ <span className="font-mono">{certPreview.activity_date}</span> — المجموع التراكمي: <strong>{certPreview.student_total_hours} / 40 ساعة</strong>.
                </p>
                <div className="flex justify-between items-center pt-4 border-t text-xs">
                  <span className="font-mono text-[#1B5E4B] font-bold">{certPreview.certificate_code}</span>
                  <span>مدير المدرسة: <strong>{principalName}</strong></span>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4 print:hidden">
                <button type="button" onClick={() => setCertPreview(null)} className="px-4 py-2 border rounded-lg text-xs">إغلاق</button>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 px-4 py-2 bg-[#1B5E4B] text-white rounded-lg text-xs font-bold">
                  <PrinterIcon className="w-4 h-4" />
                  <span>طباعة A4</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
