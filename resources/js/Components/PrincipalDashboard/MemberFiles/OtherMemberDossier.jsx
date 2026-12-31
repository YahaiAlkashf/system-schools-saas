import usePagination from '../../../hooks/usePagination';
import TablePagination from '../../Common/TablePagination';

export default function OtherMemberDossier({ profile }) {
  const { category, basic = {}, summary = {}, leaves = [] } = profile;
  const leavesPag = usePagination(leaves, 10);

  const infoPairs = (() => {
    if (category === 'student') {
      return [
        { label: 'الصف / الفصل', value: [basic.grade, basic.classroom].filter(Boolean).join(' - ') || '—' },
        { label: 'رقم الهوية', value: basic.national_id || '—', mono: true },
        { label: 'العام الدراسي', value: basic.academic_year || '—' },
        { label: 'ولي الأمر', value: basic.guardian_name || '—' },
        { label: 'جوال ولي الأمر', value: basic.parent_phone || '—', mono: true },
        { label: 'الحالة الصحية', value: basic.health_status || 'سليم' },
      ];
    }

    const roleExtra =
      category === 'vice_principal'
        ? { label: 'المسار / الوكالة', value: basic.vp_track || 'وكيل عام' }
        : category === 'counselor'
          ? { label: 'التخصص', value: basic.specialty || 'التوجيه الطلابي' }
          : { label: 'المسمى الوظيفي', value: [basic.job_title, basic.department].filter(Boolean).join(' • ') || 'إداري' };

    return [
      roleExtra,
      { label: 'رقم الهوية', value: basic.national_id || '—', mono: true },
      { label: 'رقم الجوال', value: basic.phone || '—', mono: true },
      { label: 'البريد الإلكتروني', value: basic.email || '—', mono: true },
    ];
  })();

  const kpis = (() => {
    if (category === 'vice_principal') {
      return [
        { label: 'المعاملات المرفوعة للمدير', value: summary.submitted_forms_count ?? 0 },
        { label: 'استفسارات الغياب المرسلة', value: summary.issued_inquiries_count ?? 0 },
        { label: 'أيام الإجازات', value: summary.leave_days_total ?? 0 },
      ];
    }
    if (category === 'counselor') {
      return [
        { label: 'الحالات الفردية السرية', value: summary.cases_count ?? 0 },
        { label: 'استمارات حصر الطلاب', value: summary.intake_forms_count ?? 0 },
        { label: 'المعاملات المرفوعة', value: summary.submitted_forms_count ?? 0 },
        { label: 'أيام الإجازات', value: summary.leave_days_total ?? 0 },
      ];
    }
    if (category === 'admin_staff') {
      return [
        { label: 'البلاغات والتذاكر', value: summary.tickets_count ?? 0 },
        { label: 'المهام التشغيلية', value: summary.tasks_count ?? 0 },
        { label: 'المعاملات المرفوعة', value: summary.submitted_forms_count ?? 0 },
        { label: 'أيام الإجازات', value: summary.leave_days_total ?? 0 },
      ];
    }
    return [
      { label: 'ساعات التطوع', value: `${summary.volunteer_hours ?? 0} س` },
      { label: 'إنذارات نَبِّهْ', value: summary.warnings_count ?? 0 },
      { label: 'الاختبارات الذكية', value: summary.exams_count ?? 0 },
      { label: 'سجلات العيادة الصحية', value: summary.health_records_count ?? 0 },
    ];
  })();

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] text-xs">
        {infoPairs.map((item) => (
          <div key={item.label}>
            <span className="text-[#5A6577] block">{item.label}</span>
            <strong className={`${item.mono ? 'font-mono break-all' : ''} text-[#1A202C] dark:text-[#ECEFF4]`}>
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="p-3 rounded-lg bg-white dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="text-[11px] text-[#5A6577]">{kpi.label}</div>
            <div className="text-xl font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] mt-1">{kpi.value}</div>
          </div>
        ))}
      </div>

      {leaves.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">سجل الإجازات ({leaves.length})</h4>
          <div className="border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                    <th className="py-2 px-3">النوع</th>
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
          </div>
        </div>
      )}

      <div className="p-3.5 rounded-lg bg-[#EEF5F2]/50 dark:bg-[#1F332C]/25 border border-dashed border-[#B7DFCF] dark:border-[#2D6A56] text-xs text-[#1B5E4B] dark:text-[#7AC7AE]">
        هذا الملف مهيأ لإضافة سجلات تفصيلية إضافية لهذه الفئة مستقبلاً (مثل الحضور اليومي والتقارير التفصيلية) بنفس البنية.
      </div>
    </div>
  );
}
