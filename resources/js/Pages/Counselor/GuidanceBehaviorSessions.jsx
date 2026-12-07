import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { COUNSELOR_GUIDANCE_SCHEMAS } from '../../Components/CounselorDashboard/Forms/counselorSchemas';

export default function GuidanceBehaviorSessions() {
  return (
    <CounselorLayout>
      <Head title="الجلسات الإرشادية وتعديل السلوك - لوحة الموجّه الطلابي" />
      <FormsWorkspace
        pageTitle="الجلسات الإرشادية وتعديل السلوك"
        pageSubtitle="سجل الجلسات الإرشادية، خطة تعديل السلوك، استدعاء ولي الأمر، متابعة السلوك والمواظبة، ومحاضر لجنة التوجيه"
        schemas={COUNSELOR_GUIDANCE_SCHEMAS}
        apiBase="/counselor/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </CounselorLayout>
  );
}
