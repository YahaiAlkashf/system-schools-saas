import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import LabsResourcesWorkspace from '../../Components/PrincipalDashboard/LabsResources/LabsResourcesWorkspace';

export default function LabsResources({ teachers, classrooms, schoolName, resourceTypes = [] }) {
  return (
    <VicePrincipalLayout>
      <Head title="المعامل ومصادر التعلم - لوحة الوكيل" />
      <LabsResourcesWorkspace
        teachers={teachers}
        classrooms={classrooms}
        schoolName={schoolName}
        resourceTypes={resourceTypes}
        apiBase="/vice-principal/labs-resources"
      />
    </VicePrincipalLayout>
  );
}
