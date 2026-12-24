import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import LabsResourcesWorkspace from '../../Components/PrincipalDashboard/LabsResources/LabsResourcesWorkspace';

export default function LabsResources({ teachers, classrooms, schoolName, resourceTypes = [] }) {
  return (
    <PrincipalLayout>
      <Head title="المعامل ومصادر التعلم - لوحة المدير" />
      <LabsResourcesWorkspace
        teachers={teachers}
        classrooms={classrooms}
        schoolName={schoolName}
        resourceTypes={resourceTypes}
        apiBase="/principal/labs-resources"
      />
    </PrincipalLayout>
  );
}
