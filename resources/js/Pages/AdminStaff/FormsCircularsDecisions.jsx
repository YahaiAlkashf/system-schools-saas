import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { ADMIN_CIRCULARS_DECISIONS_SCHEMAS } from '../../Components/AdminStaffDashboard/Forms/adminStaffSchemas';

export default function FormsCircularsDecisions() {
  return (
    <AdminStaffLayout>
      <Head title="التعاميم والقرارات - حقيبة المساعد الإداري" />
      <FormsWorkspace
        pageTitle="التعاميم والقرارات الإدارية"
        pageSubtitle="سجل قيد وتوزيع التعاميم الوزارية والداخلية، كشف توقيع المنسوبين بالعلم والاطلاع، وأرشيف القرارات الداخلية"
        schemas={ADMIN_CIRCULARS_DECISIONS_SCHEMAS}
        apiBase="/admin-staff/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </AdminStaffLayout>
  );
}
