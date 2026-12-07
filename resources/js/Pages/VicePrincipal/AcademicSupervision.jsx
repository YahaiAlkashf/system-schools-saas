import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_ACADEMIC_SUPERVISION_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function AcademicSupervision() {
  return (
    <VicePrincipalLayout>
      <Head title="المتابعة الصفية والمناوبة - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="المتابعة الصفية والمناوبة"
        pageSubtitle="حصص الانتظار، المناوبة اليومية، الزيارات الصفية، ملفات المعلمين، التطوير المهني، وتكليف اللجان"
        schemas={VP_ACADEMIC_SUPERVISION_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
