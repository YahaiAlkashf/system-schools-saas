import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { CURRICULUM_RESOURCES_SCHEMAS } from '../../../Components/PrincipalDashboard/TeachingLearning/teachingLearningSchemas';

export default function CurriculumResources() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="متابعة الخطط الدراسية والمناهج"
        pageSubtitle="إسناد مهام الدعم الصفي لمساعد المعلم، تجهيز التجارب العلمية بالمختبر، وحجز قاعة مصادر التعلم"
        department="teaching_learning"
        section="curriculum-resources"
        schemas={CURRICULUM_RESOURCES_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
