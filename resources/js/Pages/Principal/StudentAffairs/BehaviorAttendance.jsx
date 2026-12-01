import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { BEHAVIOR_ATTENDANCE_SCHEMAS } from '../../../Components/PrincipalDashboard/StudentAffairs/behaviorGuidanceSchemas';

export default function BehaviorAttendance() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="السلوك والمواظبة والانضباط المدرسي"
        pageSubtitle="ضبط السلوك والمخالفات، لجنة الحماية من التنمر، الاستئذان المبكر، الغياب والتأخر اليومي، وتقارير نافس والانضباط"
        department="student_affairs"
        section="behavior-attendance"
        schemas={BEHAVIOR_ATTENDANCE_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
