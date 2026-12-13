import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import AdminOperationalPlanWorkspace from '../../Components/AdminStaffDashboard/OperationalPlan/AdminOperationalPlanWorkspace';

export default function OperationalPlan({ domains }) {
  return (
    <AdminStaffLayout>
      <Head title="الخطة التشغيلية وملف الشواهد - حقيبة المساعد الإداري" />
      <AdminOperationalPlanWorkspace domains={domains} />
    </AdminStaffLayout>
  );
}
