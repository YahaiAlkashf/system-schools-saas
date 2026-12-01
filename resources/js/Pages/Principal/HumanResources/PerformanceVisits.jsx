import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { PERFORMANCE_VISITS_SCHEMAS } from '../../../Components/PrincipalDashboard/HumanResources/humanResourcesSchemas';

export default function PerformanceVisits() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="تقويم الأداء الوظيفي والزيارات الصفية"
        pageSubtitle="توثيق تقويم الأداء التشغيلي، الزيارات الصفية للمعلمين، وزيارات المشرفين التربويين والمنسقين وتوصياتهم"
        department="human_resources"
        section="performance-visits"
        schemas={PERFORMANCE_VISITS_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
