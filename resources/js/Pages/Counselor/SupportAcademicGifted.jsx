import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { COUNSELOR_ACADEMIC_GIFTED_SCHEMAS } from '../../Components/CounselorDashboard/Forms/counselorSchemas';

export default function SupportAcademicGifted() {
  return (
    <CounselorLayout>
      <Head title="صعوبات التعلم والموهوبون - لوحة الموجّه الطلابي" />
      <FormsWorkspace
        pageTitle="التأخر الدراسي وصعوبات التعلم والموهوبين"
        pageSubtitle="رعاية الموهوبين والخطط الإثرائية، الخطة التربوية الفردية (IEP) لصعوبات التعلم، وذوي الإعاقة"
        schemas={COUNSELOR_ACADEMIC_GIFTED_SCHEMAS}
        apiBase="/counselor/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </CounselorLayout>
  );
}
