import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import AdminStaffCalendarWorkspace from '../../Components/AdminStaffDashboard/Calendar/AdminStaffCalendarWorkspace';

export default function Calendar({ initialSummary, initialEvents }) {
  return (
    <AdminStaffLayout>
      <Head title="التقويم الدراسي - حقيبة المساعد الإداري" />
      <AdminStaffCalendarWorkspace initialSummary={initialSummary} initialEvents={initialEvents} />
    </AdminStaffLayout>
  );
}
