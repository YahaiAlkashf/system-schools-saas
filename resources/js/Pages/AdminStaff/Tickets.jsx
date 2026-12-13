import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import AdminTicketsWorkspace from '../../Components/AdminStaffDashboard/Tickets/AdminTicketsWorkspace';

export default function Tickets() {
  return (
    <AdminStaffLayout>
      <Head title="سجل البلاغات والرفع للجهات - حقيبة المساعد الإداري" />
      <AdminTicketsWorkspace />
    </AdminStaffLayout>
  );
}
