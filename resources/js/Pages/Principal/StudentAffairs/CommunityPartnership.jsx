import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { COMMUNITY_PARTNERSHIP_SCHEMAS } from '../../../Components/PrincipalDashboard/StudentAffairs/activitiesPartnershipSchemas';

export default function CommunityPartnership() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="شراكة أولياء الأمور والمجتمع المحلي"
        pageSubtitle="توثيق برامج الشراكة المجتمعية والتواصل مع الأسرة، وسجلات موافقات أولياء الأمور على الأنشطة والرحلات"
        department="student_affairs"
        section="community-partnership"
        schemas={COMMUNITY_PARTNERSHIP_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
