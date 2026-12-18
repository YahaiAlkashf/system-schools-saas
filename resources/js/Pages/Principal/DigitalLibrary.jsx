import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import DigitalLibraryWorkspace from '../../Components/PrincipalDashboard/DigitalLibrary/DigitalLibraryWorkspace';

export default function DigitalLibrary({ schoolName, resourceTypes }) {
  return (
    <PrincipalLayout>
      <Head title="المكتبة الرقمية ومستودع المعرفة" />
      <DigitalLibraryWorkspace schoolName={schoolName} resourceTypes={resourceTypes} />
    </PrincipalLayout>
  );
}
