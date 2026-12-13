import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { ADMIN_STUDENT_ADMISSION_SCHEMAS } from '../../Components/AdminStaffDashboard/Forms/adminStaffSchemas';

export default function FormsStudentAdmission() {
  return (
    <AdminStaffLayout>
      <Head title="شؤون الطلاب والقبول - حقيبة المساعد الإداري" />
      <FormsWorkspace
        pageTitle="شؤون الطلاب والقبول والتسجيل"
        pageSubtitle="تسجيل وقبول الطلاب، حصر المنقطعين، تسليم واستلام الملفات، استئذان الطلاب، إشعارات الغياب، وبيانات نور ومدرستي"
        schemas={ADMIN_STUDENT_ADMISSION_SCHEMAS}
        apiBase="/admin-staff/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </AdminStaffLayout>
  );
}
