import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { ACTIVITIES_SCHEMAS } from '../../../Components/PrincipalDashboard/StudentAffairs/activitiesPartnershipSchemas';

export default function Activities() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="الأنشطة غير الصفية"
        pageSubtitle="تخطيط وتقويم البرامج الطلابية، المسابقات والرحلات، المبادرات والتطوع، الإذاعة والمناسبات الوطنية، والجوائز والتميز"
        department="student_affairs"
        section="activities"
        schemas={ACTIVITIES_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
