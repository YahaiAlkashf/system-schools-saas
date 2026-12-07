import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { COUNSELOR_CARE_SCHEMAS } from '../../Components/CounselorDashboard/Forms/counselorSchemas';

export default function CareCasesProtection() {
  return (
    <CounselorLayout>
      <Head title="دراسة الحالة والحماية والرعاية - لوحة الموجّه الطلابي" />
      <FormsWorkspace
        pageTitle="دراسة الحالة والحماية والرعاية الصحية"
        pageSubtitle="دراسة الحالة الفردية، الإحالة الصحية الطارئة، لجنة التوجيه والحماية، ذوي الدخل المحدود، والحالات الأسرية الحرجة"
        schemas={COUNSELOR_CARE_SCHEMAS}
        apiBase="/counselor/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </CounselorLayout>
  );
}
