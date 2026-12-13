import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { ADMIN_STAFF_ATTENDANCE_SCHEMAS } from '../../Components/AdminStaffDashboard/Forms/adminStaffSchemas';

export default function FormsStaffAttendance() {
  return (
    <AdminStaffLayout>
      <Head title="شؤون الموظفين والدوام - حقيبة المساعد الإداري" />
      <FormsWorkspace
        pageTitle="شؤون الموظفين والدوام"
        pageSubtitle="الاستئذان، طلبات الإجازات، حصر الغياب الشهري، التكليفات، المساءلات، المباشرة وإخلاء الطرف، والخطابات الرسمية"
        schemas={ADMIN_STAFF_ATTENDANCE_SCHEMAS}
        apiBase="/admin-staff/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </AdminStaffLayout>
  );
}
