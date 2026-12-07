import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_STUDENT_ACTIVITIES_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function StudentActivitiesGuidance() {
  return (
    <VicePrincipalLayout>
      <Head title="التميز والأندية والمسابقات - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="التميز والأندية والمسابقات"
        pageSubtitle="رصد الحالات الإيجابية والتميز الفوري، موافقات أولياء الأمور، الأندية والساعات التطوعية، وترشيح المسابقات والموهوبين"
        schemas={VP_STUDENT_ACTIVITIES_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
