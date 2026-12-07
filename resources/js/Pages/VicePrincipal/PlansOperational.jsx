import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_PLANS_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function PlansOperational() {
  return (
    <VicePrincipalLayout>
      <Head title="الخطط التشغيلية والتحسين - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="الخطط التشغيلية والتحسين"
        pageSubtitle="متابعة الخطة التشغيلية، خطط تحسين نواتج التعلم (نافس) والانضباط، وخطة الأمن والسلامة والإخلاء"
        schemas={VP_PLANS_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
