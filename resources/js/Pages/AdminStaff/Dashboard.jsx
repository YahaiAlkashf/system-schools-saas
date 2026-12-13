import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import AdminStaffHomeWorkspace from '../../Components/AdminStaffDashboard/Home/AdminStaffHomeWorkspace';

export default function Dashboard({ stats, recentRecords, calendarSummary }) {
  return (
    <AdminStaffLayout>
      <Head title="الرئيسية - حقيبة المساعد الإداري" />
      <AdminStaffHomeWorkspace
        stats={stats}
        recentRecords={recentRecords}
        calendarSummary={calendarSummary}
      />
    </AdminStaffLayout>
  );
}
