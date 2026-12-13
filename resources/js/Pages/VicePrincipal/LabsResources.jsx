import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import LabsResourcesWorkspace from '../../Components/PrincipalDashboard/LabsResources/LabsResourcesWorkspace';

export default function LabsResources({ teachers, classrooms, schoolName }) {
  return (
    <VicePrincipalLayout>
      <Head title="المعامل ومصادر التعلم - لوحة الوكيل" />
      <LabsResourcesWorkspace
        teachers={teachers}
        classrooms={classrooms}
        schoolName={schoolName}
        apiBase="/vice-principal/labs-resources"
      />
    </VicePrincipalLayout>
  );
}
