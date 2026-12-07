import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_SCHOOL_ATTENDANCE_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function SchoolAttendanceInquiries() {
  return (
    <VicePrincipalLayout>
      <Head title="الدوام والمساءلات الإدارية - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="الدوام والمساءلات الإدارية"
        pageSubtitle="سجل الدوام الرسمي، لفت النظر، المساءلة الإدارية، محضر الامتناع عن التوقيع، الاستدعاء الإداري، وتسليم المهام"
        schemas={VP_SCHOOL_ATTENDANCE_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
