import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_ACADEMIC_EXAMS_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function AcademicExams() {
  return (
    <VicePrincipalLayout>
      <Head title="الاختبارات والكنترول والدرجات - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="الاختبارات والكنترول والدرجات"
        pageSubtitle="لجان الاختبارات، محاضر فتح المظاريف، الغياب اليومي، تسليم أوراق الإجابة، الكنترول، تعديل الدرجات وتحديد المستوى"
        schemas={VP_ACADEMIC_EXAMS_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
