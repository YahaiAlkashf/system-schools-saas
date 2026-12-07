import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { COUNSELOR_PROGRAMS_REPORTS_SCHEMAS } from '../../Components/CounselorDashboard/Forms/counselorSchemas';

export default function SupportProgramsReports() {
  return (
    <CounselorLayout>
      <Head title="برامج التوجيه والتقارير - لوحة الموجّه الطلابي" />
      <FormsWorkspace
        pageTitle="برامج التوجيه الطلابي والتقارير الختامية"
        pageSubtitle="خطة البرامج الإرشادية والأسابيع التوعوية، والتقرير الفصلي والختامي لإنجازات التوجيه الطلابي"
        schemas={COUNSELOR_PROGRAMS_REPORTS_SCHEMAS}
        apiBase="/counselor/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </CounselorLayout>
  );
}
