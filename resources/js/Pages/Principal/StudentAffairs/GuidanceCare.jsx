import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { GUIDANCE_CARE_SCHEMAS } from '../../../Components/PrincipalDashboard/StudentAffairs/behaviorGuidanceSchemas';

export default function GuidanceCare() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="التوجيه والرعاية الصحية والإنسانية"
        pageSubtitle="دراسة الحالة الإرشادية، الحالات الصحية الطارئة، بيانات نور ومدرستي، البطاقات ورموز QR، والحالات الإنسانية والخاصة"
        department="student_affairs"
        section="guidance-care"
        schemas={GUIDANCE_CARE_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
