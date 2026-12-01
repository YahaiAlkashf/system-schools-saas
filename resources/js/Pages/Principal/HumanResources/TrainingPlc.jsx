import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import FormsWorkspace from '../../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { TRAINING_PLC_SCHEMAS } from '../../../Components/PrincipalDashboard/HumanResources/humanResourcesSchemas';

export default function TrainingPlc() {
  return (
    <PrincipalLayout>
      <FormsWorkspace
        pageTitle="الاحتياجات التدريبية ومجتمعات التعلم"
        pageSubtitle="تخطيط المتابعة الميدانية والإشرافية وتوثيق التطوير المهني وتبادل الزيارات ومجتمعات التعلم (PLC)"
        department="human_resources"
        section="training-plc"
        schemas={TRAINING_PLC_SCHEMAS}
      />
    </PrincipalLayout>
  );
}
