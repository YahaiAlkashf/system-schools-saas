import { Head } from '@inertiajs/react';
import PrincipalLayout from '@/Layouts/PrincipalLayout';
import CustomFormsWorkspace from '@/Components/PrincipalDashboard/CustomForms/CustomFormsWorkspace';

export default function CustomForms({ initialTemplates = [] }) {
  return (
    <PrincipalLayout>
      <Head title="المسودات المخصصة" />
      <CustomFormsWorkspace initialTemplates={initialTemplates} />
    </PrincipalLayout>
  );
}
