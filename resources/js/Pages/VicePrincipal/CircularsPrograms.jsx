import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_CIRCULARS_PROGRAMS_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function CircularsPrograms() {
  return (
    <VicePrincipalLayout>
      <Head title="التعاميم والبرامج النوعية - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="التعاميم والبرامج النوعية"
        pageSubtitle="سجل التعاميم الداخلية والمنصات الوزارية، وتقييم البرامج التشغيلية والنوعية وقياس الأثر"
        schemas={VP_CIRCULARS_PROGRAMS_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
