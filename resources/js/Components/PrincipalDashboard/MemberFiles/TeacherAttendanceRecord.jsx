import { useState } from 'react';
import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

const STATUS_STYLE = {
  pending_teacher: 'bg-amber-50 text-amber-700',
  submitted_by_teacher: 'bg-blue-50 text-blue-700',
  forwarded_to_principal: 'bg-purple-50 text-purple-700',
  approved_by_principal: 'bg-emerald-50 text-emerald-700',
  returned_to_vp: 'bg-red-50 text-red-700',
};

export default function TeacherAttendanceRecord({ profile }) {
  const [subTab, setSubTab] = useState('inquiries');
  const { basic = {}, summary = {}, absence_inquiries = [], missed_periods = [], covered_periods = [], leaves = [] } = profile;
  const missedPag = usePagination(missed_periods, 10);
  const coveredPag = usePagination(covered_periods, 10);
  const leavesPag = usePagination(leaves, 10);

  return (
    <div className="space-y-5">
      {/* Basic Information */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] text-xs">
        <div><span className="text-[#5A6577] block">المادة / التخصص</span><strong className="text-[#1B5E4B] dark:text-[#7AC7AE]">{basic.subject || basic.specialty || '—'}</strong></div>
        <div><span className="text-[#5A6577] block">رقم الهوية</span><strong className="font-mono">{basic.national_id || '—'}</strong></div>
        <div><span className="text-[#5A6577] block">رقم الجوال</span><strong className="font-mono">{basic.phone || '—'}</strong></div>
        <div><span className="text-[#5A6577] block">البريد الإلكتروني</span><strong className="font-mono break-all">{basic.email || '—'}</strong></div>
        <div><span className="text-[#5A6577] block">الرتبة / الرقم الوظيفي</span><strong>{[basic.rank_level, basic.job_number].filter(Boolean).join(' • ') || '—'}</strong></div>
        <div><span className="text-[#5A6577] block">النصاب الأسبوعي</span><strong className="font-mono">{basic.weekly_quota ?? 24} حصة</strong></div>
      </div>

      {/* Attendance & Activity KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-lg bg-white dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="text-[11px] text-[#5A6577]">حصص الجدول الأسبوعي</div>
          <div className="text-xl font-extrabold text-[#1F3A5F] dark:text-[#93C5FD] mt-1">{summary.weekly_periods_count ?? 0}</div>
        </div>
        <div className="p-3 rounded-lg bg-white dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="text-[11px] text-[#5A6577]">حصص غاب / اعتذر عنها</div>
          <div className="text-xl font-extrabold text-amber-600 mt-1">{summary.missed_periods_count ?? 0}</div>
        </div>
        <div className="p-3 rounded-lg bg-white dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="text-[11px] text-[#5A6577]">حصص انتظار غطاها</div>
          <div className="text-xl font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] mt-1">{summary.covered_periods_count ?? 0}</div>
        </div>
        <div className="p-3 rounded-lg bg-white dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="text-[11px] text-[#5A6577]">استفسارات الغياب / الإجازات</div>
          <div className="text-xl font-extrabold text-[#1A202C] dark:text-[#ECEFF4] mt-1">
            {summary.inquiries_total ?? 0}
            <span className="text-[11px] font-semibold text-[#5A6577] mr-1.5">({summary.leave_days_total ?? 0} يوم إجازة)</span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2">
        {[
          { id: 'inquiries', label: `استفسارات الغياب والاعتذارات (${absence_inquiries.length})` },
          { id: 'missed', label: `حصص الغياب والاعتذار (${missed_periods.length})` },
          { id: 'covered', label: `حصص الانتظار التي حضرها (${covered_periods.length})` },
          { id: 'leaves', label: `سجل الإجازات (${leaves.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              subTab === tab.id
                ? 'bg-[#1B5E4B] text-white'
                : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sub-Tab Contents */}
      {subTab === 'inquiries' && (
        <div className="space-y-2.5">
          {absence_inquiries.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#7A869A]">لا توجد استفسارات غياب أو تأخر مسجلة لهذا المعلم.</p>
          ) : (
            absence_inquiries.map((inq) => (
              <div key={inq.id} className="p-3.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    {inq.inquiry_type_label} — <span className="font-mono">{inq.incident_date}</span>
                    {inq.period_number ? ` (الحصة ${inq.period_number})` : ''}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${STATUS_STYLE[inq.status] || 'bg-slate-100 text-slate-700'}`}>
                    {inq.status_label}
                  </span>
                </div>
                {inq.teacher_excuse && (
                  <p className="text-[#4A5568] dark:text-[#CBD5E1]">
                    <strong>عذر المعلم:</strong> {inq.teacher_excuse}
                  </p>
                )}
                <div className="flex flex-wrap gap-4 text-[11px] text-[#5A6577]">
                  {inq.vp_decision_label && <span>توصية الوكيل: <strong>{inq.vp_decision_label}</strong></span>}
                  {inq.principal_decision_label && <span>قرار المدير: <strong className="text-[#1B5E4B]">{inq.principal_decision_label}</strong></span>}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'missed' && (
        <div>
          {missed_periods.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#7A869A]">لا توجد حصص غياب أو انتظار مسجلة على هذا المعلم.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                      <th className="py-2 px-3">التاريخ</th>
                      <th className="py-2 px-3">الحصة</th>
                      <th className="py-2 px-3">الفصل / المادة</th>
                      <th className="py-2 px-3">المعلم البديل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {missedPag.paginatedItems.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2 px-3 font-mono">{w.waiting_date}</td>
                        <td className="py-2 px-3 font-bold">الحصة {w.period_number}</td>
                        <td className="py-2 px-3">{[w.classroom_name, w.subject].filter(Boolean).join(' — ') || '—'}</td>
                        <td className="py-2 px-3 text-[#1B5E4B] font-semibold">{w.substitute_teacher_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={missedPag.page}
                totalPages={missedPag.totalPages}
                totalItems={missedPag.totalItems}
                perPage={missedPag.perPage}
                onPageChange={missedPag.setPage}
              />
            </>
          )}
        </div>
      )}

      {subTab === 'covered' && (
        <div>
          {covered_periods.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#7A869A]">لم يسند لهذا المعلم حصص انتظار كبديل بعد.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                      <th className="py-2 px-3">التاريخ</th>
                      <th className="py-2 px-3">الحصة</th>
                      <th className="py-2 px-3">الفصل / المادة</th>
                      <th className="py-2 px-3">بدلاً عن المعلم</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {coveredPag.paginatedItems.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2 px-3 font-mono">{w.waiting_date}</td>
                        <td className="py-2 px-3 font-bold">الحصة {w.period_number}</td>
                        <td className="py-2 px-3">{[w.classroom_name, w.subject].filter(Boolean).join(' — ') || '—'}</td>
                        <td className="py-2 px-3">{w.absent_teacher_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={coveredPag.page}
                totalPages={coveredPag.totalPages}
                totalItems={coveredPag.totalItems}
                perPage={coveredPag.perPage}
                onPageChange={coveredPag.setPage}
              />
            </>
          )}
        </div>
      )}

      {subTab === 'leaves' && (
        <div>
          {leaves.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#7A869A]">لا توجد إجازات مسجلة لهذا المعلم.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                      <th className="py-2 px-3">نوع الإجازة</th>
                      <th className="py-2 px-3">من</th>
                      <th className="py-2 px-3">إلى</th>
                      <th className="py-2 px-3">الأيام</th>
                      <th className="py-2 px-3">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                    {leavesPag.paginatedItems.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 px-3 font-bold">{l.leave_type_label}</td>
                        <td className="py-2 px-3 font-mono">{l.start_date}</td>
                        <td className="py-2 px-3 font-mono">{l.end_date}</td>
                        <td className="py-2 px-3 font-mono font-bold">{l.days_count}</td>
                        <td className="py-2 px-3">{l.status_label}</td>
                      </tr>
                    ))}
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
