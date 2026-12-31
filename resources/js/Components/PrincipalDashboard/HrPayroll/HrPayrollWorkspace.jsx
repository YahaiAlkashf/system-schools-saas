import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  ArrowDownTrayIcon,
  BanknotesIcon,
  CalculatorIcon,
  CalendarDaysIcon,
  PlusIcon,
  PrinterIcon,
  ReceiptPercentIcon,
  TrashIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const LEAVE_BADGE = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300',
};

export default function HrPayrollWorkspace({
  schoolName = '',
  staff = [],
  ranks = [],
  leaveTypes = [],
  leaveStatuses = [],
}) {
  const [activeTab, setActiveTab] = useState('payroll');
  const [payrollMonth, setPayrollMonth] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    employees_count: 0,
    total_gross: 0,
    total_deductions: 0,
    total_net: 0,
    pending_leaves: 0,
  });
  const [payrolls, setPayrolls] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const payrollsPag = usePagination(payrolls, 10);
  const leavesPag = usePagination(leaves, 10);

  // Faris Salary Calculator Modal
  const [showPayModal, setShowPayModal] = useState(false);
  const [savingPay, setSavingPay] = useState(false);
  const defaultRank = ranks.find((r) => r.value === 'practitioner') || ranks[0] || {
    value: 'practitioner',
    base_salary: 7570,
    annual_increment: 500,
    transport_allowance: 700,
  };

  const [payForm, setPayForm] = useState({
    user_id: '',
    employee_name: '',
    national_id: '',
    rank: defaultRank.value,
    step_level: 1,
    basic_salary: defaultRank.base_salary,
    housing_allowance: 0,
    transport_allowance: defaultRank.transport_allowance,
    other_allowances: 0,
    gosi_deduction: Number((defaultRank.base_salary * 0.09).toFixed(2)),
    absence_deduction: 0,
    notes: '',
  });

  // Leave Modal
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [savingLeave, setSavingLeave] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    user_id: '',
    employee_name: '',
    leave_type: leaveTypes[0]?.value || 'annual',
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date().toISOString().slice(0, 10),
    status: 'pending',
    deduction_amount: 0,
    notes: '',
  });

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/hr-payroll/data', {
        params: { payroll_month: payrollMonth },
      });
      setSummary(data.summary || {});
      setPayrolls(data.payrolls || []);
      setLeaves(data.leaves || []);
    } catch {
      showToast('تعذّر تحميل بيانات الموارد البشرية والمسيرات.', 'error');
    } finally {
      setLoading(false);
    }
  }, [payrollMonth]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const recalcFarisSalary = (rankValue, stepLevel) => {
    const r = ranks.find((item) => item.value === rankValue) || defaultRank;
    const step = Math.max(1, Math.min(6, Number(stepLevel || 1)));
    const basic = Number((r.base_salary + (step - 1) * r.annual_increment).toFixed(2));
    const gosi = Number((basic * 0.09).toFixed(2));
    setPayForm((prev) => ({
      ...prev,
      rank: rankValue,
      step_level: step,
      basic_salary: basic,
      transport_allowance: r.transport_allowance,
      gosi_deduction: gosi,
    }));
  };

  const previewNet =
    Number(payForm.basic_salary || 0) +
    Number(payForm.housing_allowance || 0) +
    Number(payForm.transport_allowance || 0) +
    Number(payForm.other_allowances || 0) -
    Number(payForm.gosi_deduction || 0) -
    Number(payForm.absence_deduction || 0);

  const handleSavePayroll = async (e) => {
    e.preventDefault();
    setSavingPay(true);
    try {
      const chosen = staff.find((u) => String(u.id) === String(payForm.user_id));
      const { data } = await axios.post('/principal/hr-payroll/payrolls', {
        ...payForm,
        user_id: chosen ? chosen.id : null,
        employee_name: chosen ? chosen.name : payForm.employee_name,
        payroll_month: payrollMonth,
      });
      showToast(data.message || 'تم إضافة الموظف للمسير.');
      setShowPayModal(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الراتب.', 'error');
    } finally {
      setSavingPay(false);
    }
  };

  const handleDeletePayroll = async (id) => {
    if (!(await confirmDialog('حذف هذا السجل من مسير الرواتب؟'))) return;
    try {
      await axios.delete(`/principal/hr-payroll/payrolls/${id}`);
      showToast('تم حذف السجل.');
      fetchData();
    } catch {
      showToast('تعذّر الحذف.', 'error');
    }
  };

  const handleSaveLeave = async (e) => {
    e.preventDefault();
    setSavingLeave(true);
    try {
      const chosen = staff.find((u) => String(u.id) === String(leaveForm.user_id));
      const { data } = await axios.post('/principal/hr-payroll/leaves', {
        ...leaveForm,
        user_id: chosen ? chosen.id : null,
        employee_name: chosen ? chosen.name : leaveForm.employee_name,
      });
      showToast(data.message || 'تم تسجيل الإجازة.');
      setShowLeaveModal(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من تواريخ وبيانات الإجازة.', 'error');
    } finally {
      setSavingLeave(false);
    }
  };

  const handleLeaveStatus = async (id, status) => {
    try {
      await axios.put(`/principal/hr-payroll/leaves/${id}`, { status });
      showToast('تم تحديث حالة الإجازة.');
      fetchData();
    } catch {
      showToast('تعذّر تحديث الحالة.', 'error');
    }
  };

  const handleDeleteLeave = async (id) => {
    if (!(await confirmDialog('حذف سجل الإجازة؟'))) return;
    try {
      await axios.delete(`/principal/hr-payroll/leaves/${id}`);
      fetchData();
    } catch {
      showToast('تعذّر الحذف.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            الموارد البشرية والمسيرات المالية (سلم فارس والإجازات)
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — حاسبة الرواتب والعلاوة السنوية، مسير الرواتب الشهري، وسجل الإجازات والحسميات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <input
            type="month"
            value={payrollMonth}
            onChange={(e) => setPayrollMonth(e.target.value)}
            className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-mono font-semibold px-3 py-2"
          />
          <a
            href={`/principal/hr-payroll/export?payroll_month=${encodeURIComponent(payrollMonth)}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold"
          >
            <ArrowDownTrayIcon className="w-4 h-4 text-[#1B5E4B]" />
            <span>تصدير CSV</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold"
          >
            <PrinterIcon className="w-4 h-4 text-[#1B5E4B]" />
            <span>طباعة المسير A4</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPayModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
          >
            <PlusIcon className="w-4 h-4" />
            <span>إضافة للمسير</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>الموظفون بالمسير</span>
            <UsersIcon className="w-5 h-5 text-[#1B5E4B]" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums">{summary.employees_count || 0}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>إجمالي المستحقات</span>
            <BanknotesIcon className="w-5 h-5 text-sky-600" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums">{formatMoney(summary.total_gross)} <span className="text-xs font-medium text-[#5A6577]">ريال</span></div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>إجمالي الحسميات</span>
            <ReceiptPercentIcon className="w-5 h-5 text-rose-600" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-rose-600">{formatMoney(summary.total_deductions)} <span className="text-xs font-medium text-[#5A6577]">ريال</span></div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>صافي المسير الشهري</span>
            <CalculatorIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">{formatMoney(summary.total_net)} <span className="text-xs font-medium text-[#5A6577]">ريال</span></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036] print:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('payroll')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold ${activeTab === 'payroll' ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] hover:bg-[#F3F5F7]'}`}
            >
              مسير الرواتب ({payrollMonth})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leaves')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold ${activeTab === 'leaves' ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] hover:bg-[#F3F5F7]'}`}
            >
              <CalendarDaysIcon className="w-4 h-4" />
              <span>سجل الإجازات والحسميات ({leaves.length})</span>
            </button>
          </div>
          {activeTab === 'leaves' && (
            <button
              type="button"
              onClick={() => setShowLeaveModal(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold"
            >
              <PlusIcon className="w-4 h-4" />
              <span>تسجيل إجازة</span>
            </button>
          )}
        </div>

        {/* Tab 1: Payroll Table */}
        {activeTab === 'payroll' && (
          <div className="p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                    <th className="py-2.5 px-3 font-bold">الموظف</th>
                    <th className="py-2.5 px-3 font-bold">الرتبة / الدرجة</th>
                    <th className="py-2.5 px-3 font-bold">الأساسي</th>
                    <th className="py-2.5 px-3 font-bold">البدلات</th>
                    <th className="py-2.5 px-3 font-bold">التقاعد/التأمينات</th>
                    <th className="py-2.5 px-3 font-bold">حسم الغياب</th>
                    <th className="py-2.5 px-3 font-bold">الصافي (ريال)</th>
                    <th className="py-2.5 px-3 font-bold text-center print:hidden">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {loading ? (
                    <tr><td colSpan={8} className="py-8 text-center text-[#5A6577]">جاري التحميل...</td></tr>
                  ) : payrolls.length === 0 ? (
                    <tr><td colSpan={8} className="py-8 text-center text-[#5A6577]">لا توجد سجلات مسير لهذا الشهر بعد.</td></tr>
                  ) : (
                    payrollsPag.paginatedItems.map((p) => {
                      const allowances = p.housing_allowance + p.transport_allowance + p.other_allowances;
                      return (
                        <tr key={p.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272D]">
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{p.employee_name}</div>
                            {p.national_id && <div className="text-[11px] font-mono text-[#5A6577]">{p.national_id}</div>}
                          </td>
                          <td className="py-2.5 px-3">{p.rank_label} — الدرجة {p.step_level}</td>
                          <td className="py-2.5 px-3 tabular-nums">{formatMoney(p.basic_salary)}</td>
                          <td className="py-2.5 px-3 tabular-nums text-emerald-700">{formatMoney(allowances)}</td>
                          <td className="py-2.5 px-3 tabular-nums text-rose-600">{formatMoney(p.gosi_deduction)}</td>
                          <td className="py-2.5 px-3 tabular-nums text-rose-600">{formatMoney(p.absence_deduction)}</td>
                          <td className="py-2.5 px-3 font-extrabold tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">{formatMoney(p.net_salary)}</td>
                          <td className="py-2.5 px-3 text-center print:hidden">
                            <button type="button" onClick={() => handleDeletePayroll(p.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded">
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <TablePagination
              page={payrollsPag.page}
              totalPages={payrollsPag.totalPages}
              totalItems={payrollsPag.totalItems}
              perPage={payrollsPag.perPage}
              onPageChange={payrollsPag.setPage}
            />
          </div>
        )}

        {/* Tab 2: Leaves */}
        {activeTab === 'leaves' && (
          <div className="p-5">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] dark:bg-[#14171A] border-y border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                    <th className="py-2.5 px-3 font-bold">الموظف</th>
                    <th className="py-2.5 px-3 font-bold">نوع الإجازة</th>
                    <th className="py-2.5 px-3 font-bold">الفترة</th>
                    <th className="py-2.5 px-3 font-bold">الأيام</th>
                    <th className="py-2.5 px-3 font-bold">مبلغ الحسم</th>
                    <th className="py-2.5 px-3 font-bold">الحالة</th>
                    <th className="py-2.5 px-3 font-bold text-center print:hidden">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                  {leaves.length === 0 ? (
                    <tr><td colSpan={7} className="py-8 text-center text-[#5A6577]">لا توجد طلبات إجازات مسجلة.</td></tr>
                  ) : (
                    leavesPag.paginatedItems.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 px-3 font-bold">{l.employee_name}</td>
                        <td className="py-2.5 px-3">{l.leave_type_label}</td>
                        <td className="py-2.5 px-3 tabular-nums">{l.start_date} → {l.end_date}</td>
                        <td className="py-2.5 px-3 font-bold tabular-nums">{l.days_count}</td>
                        <td className="py-2.5 px-3 tabular-nums text-rose-600">{formatMoney(l.deduction_amount)}</td>
                        <td className="py-2.5 px-3">
                          <select
                            value={l.status}
                            onChange={(e) => handleLeaveStatus(l.id, e.target.value)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border ${LEAVE_BADGE[l.status] || ''}`}
                          >
                            {leaveStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                        </td>
                        <td className="py-2.5 px-3 text-center print:hidden">
                          <button type="button" onClick={() => handleDeleteLeave(l.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded">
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
              page={leavesPag.page}
              totalPages={leavesPag.totalPages}
              totalItems={leavesPag.totalItems}
              perPage={leavesPag.perPage}
              onPageChange={leavesPag.setPage}
            />
          </div>
        )}
      </div>

      {/* Modal 1: Add Payroll + Faris Calculator */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto print:hidden">
          <div className="w-full max-w-xl rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold">حاسبة سلم فارس وإضافة موظف للمسير ({payrollMonth})</h3>
              <button type="button" onClick={() => setShowPayModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSavePayroll} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">اختر من منسوبي المدرسة</label>
                  <select
                    value={payForm.user_id}
                    onChange={(e) => {
                      const u = staff.find((item) => String(item.id) === e.target.value);
                      setPayForm({ ...payForm, user_id: e.target.value, employee_name: u ? u.name : payForm.employee_name });
                    }}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  >
                    <option value="">— أو اكتب الاسم يدوياً —</option>
                    {staff.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">اسم الموظف *</label>
                  <input type="text" required value={payForm.employee_name} onChange={(e) => setPayForm({ ...payForm, employee_name: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الرتبة التعليمية (نظام فارس) *</label>
                  <select
                    value={payForm.rank}
                    onChange={(e) => recalcFarisSalary(e.target.value, payForm.step_level)}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  >
                    {ranks.map((r) => <option key={r.value} value={r.value}>{r.label} (+{r.annual_increment} علاوة)</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الدرجة (1 - 6) *</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={payForm.step_level}
                    onChange={(e) => recalcFarisSalary(payForm.rank, e.target.value)}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الراتب الأساسي *</label>
                  <input type="number" step="0.01" required value={payForm.basic_salary} onChange={(e) => setPayForm({ ...payForm, basic_salary: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">بدل النقل</label>
                  <input type="number" step="0.01" value={payForm.transport_allowance} onChange={(e) => setPayForm({ ...payForm, transport_allowance: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">بدل السكن / أخرى</label>
                  <input type="number" step="0.01" value={payForm.housing_allowance} onChange={(e) => setPayForm({ ...payForm, housing_allowance: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">حسم التقاعد / التأمينات (9%)</label>
                  <input type="number" step="0.01" value={payForm.gosi_deduction} onChange={(e) => setPayForm({ ...payForm, gosi_deduction: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">حسم غياب / تأخر</label>
                  <input type="number" step="0.01" value={payForm.absence_deduction} onChange={(e) => setPayForm({ ...payForm, absence_deduction: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono" />
                </div>
              </div>

              <div className="rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] p-3 flex items-center justify-between text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                <span>صافي الراتب المستحق:</span>
                <span className="text-base tabular-nums">{formatMoney(previewNet)} ريال</span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowPayModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={savingPay} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {savingPay ? 'جاري الحفظ...' : 'اعتماد في المسير'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Add Leave */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold">تسجيل إجازة موظف</h3>
              <button type="button" onClick={() => setShowLeaveModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveLeave} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">اسم الموظف *</label>
                  <input type="text" required value={leaveForm.employee_name} onChange={(e) => setLeaveForm({ ...leaveForm, employee_name: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">نوع الإجازة *</label>
                  <select value={leaveForm.leave_type} onChange={(e) => setLeaveForm({ ...leaveForm, leave_type: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2">
                    {leaveTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">مبلغ الحسم (إن وجد)</label>
                  <input type="number" min="0" step="0.01" value={leaveForm.deduction_amount} onChange={(e) => setLeaveForm({ ...leaveForm, deduction_amount: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">من تاريخ *</label>
                  <input type="date" required value={leaveForm.start_date} onChange={(e) => setLeaveForm({ ...leaveForm, start_date: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">إلى تاريخ *</label>
                  <input type="date" required value={leaveForm.end_date} onChange={(e) => setLeaveForm({ ...leaveForm, end_date: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowLeaveModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={savingLeave} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {savingLeave ? 'جاري الحفظ...' : 'حفظ الإجازة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
