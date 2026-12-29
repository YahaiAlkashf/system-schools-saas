import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { SCHOOL_HEALTH_SCHEMAS } from '../../../Components/PrincipalDashboard/SchoolHealth/schoolHealthSchemas';

export default function SchoolHealthIndex() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="حقيبة الصحة المدرسية (16 نموذجاً وزارياً)"
        pageSubtitle="النماذج والسجلات المعتمدة من الدليل الإجرائي للموجه الصحي (م ت 100 – م ن 108) مع الطباعة A4 والتوقيع والختم"
        department="student_affairs"
        section="school-health"
        schemas={SCHOOL_HEALTH_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
