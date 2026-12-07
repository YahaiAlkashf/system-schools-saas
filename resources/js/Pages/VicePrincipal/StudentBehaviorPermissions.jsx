import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_STUDENT_BEHAVIOR_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function StudentBehaviorPermissions() {
  return (
    <VicePrincipalLayout>
      <Head title="السلوك والمواظبة والاستئذان - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="السلوك والمواظبة والاستئذان"
        pageSubtitle="إشعارات أولياء الأمور، التحويل للتوجيه الطلابي، أذونات الانصراف أثناء الدوام، وحصر بيانات الطلاب"
        schemas={VP_STUDENT_BEHAVIOR_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
