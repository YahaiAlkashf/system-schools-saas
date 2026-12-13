import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import AdminStaffApprovalsWorkspace from '../../Components/AdminStaffDashboard/Approvals/AdminStaffApprovalsWorkspace';

export default function Approvals() {
  return (
    <AdminStaffLayout>
      <Head title="معاملات الاعتماد - حقيبة المساعد الإداري" />
      <AdminStaffApprovalsWorkspace />
    </AdminStaffLayout>
  );
}
