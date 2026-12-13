import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import SchoolRadioWorkspace from '../../Components/PrincipalDashboard/Radio/SchoolRadioWorkspace';

export default function SchoolRadio({
  schoolName,
  categories,
  statuses,
  templates,
}) {
  return (
    <PrincipalLayout>
      <Head title="الإذاعة المدرسية الذكية" />
      <SchoolRadioWorkspace
        schoolName={schoolName}
        categories={categories}
        statuses={statuses}
        templates={templates}
      />
    </PrincipalLayout>
  );
}
