import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { TIMETABLE_WAITING_SCHEMAS } from '../../../Components/PrincipalDashboard/TeachingLearning/teachingLearningSchemas';

export default function TimetableWaiting() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="الجدول المدرسي وحصص الانتظار"
        pageSubtitle="توثيق الجاهزية التشغيلية والانضباط اليومي، توزيع الأنصبة، وجداول الانتظار الأسبوعية"
        department="teaching_learning"
        section="timetable-waiting"
        schemas={TIMETABLE_WAITING_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
