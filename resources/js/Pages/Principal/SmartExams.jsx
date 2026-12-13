import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SmartExamsWorkspace from '../../Components/PrincipalDashboard/SmartExams/SmartExamsWorkspace';

export default function SmartExams({ schoolName, students, bloomLevels, difficulties }) {
  return (
    <PrincipalLayout>
      <Head title="الاختبارات والتصحيح الذكي والفاقد التعليمي" />
      <SmartExamsWorkspace
        schoolName={schoolName}
        students={students}
        bloomLevels={bloomLevels}
        difficulties={difficulties}
      />
    </PrincipalLayout>
  );
}
