import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { MEETINGS_QUALITY_SCHEMAS } from '../../../Components/PrincipalDashboard/PlanningGovernance/MeetingsQuality/meetingsQualitySchemas';

export default function MeetingsQuality() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="محاضر الاجتماعات والتقويم الذاتي"
        pageSubtitle="توثيق محاضر مجالس ولجان المدرسة، متابعة مؤشرات التقويم الذاتي، التحليل الرباعي (SWOT)، ومصفوفة الخطة التشغيلية"
        department="planning_governance"
        section="meetings-quality"
        schemas={MEETINGS_QUALITY_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
