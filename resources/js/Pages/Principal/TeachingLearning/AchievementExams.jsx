import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { ACHIEVEMENT_EXAMS_SCHEMAS } from '../../../Components/PrincipalDashboard/TeachingLearning/teachingLearningSchemas';

export default function AchievementExams() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="الاختبارات والتحصيل الدراسي والخطط العلاجية"
        pageSubtitle="متابعة نواتج التعلم، رعاية الموهوبين، الخطط التربوية الفردية (IEP)، لجان الكنترول، وتحليل النتائج والفاقد التعليمي"
        department="teaching_learning"
        section="achievement-exams"
        schemas={ACHIEVEMENT_EXAMS_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
