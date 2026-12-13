import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import TrainingHallWorkspace from '../../Components/PrincipalDashboard/TrainingHall/TrainingHallWorkspace';

export default function TrainingHall({ schoolName, principalName, staff, deliveryModes, statuses }) {
  return (
    <PrincipalLayout>
      <Head title="قاعة التدريب الإلكتروني" />
      <TrainingHallWorkspace
        schoolName={schoolName}
        principalName={principalName}
        staff={staff}
        deliveryModes={deliveryModes}
        statuses={statuses}
      />
    </PrincipalLayout>
  );
}
