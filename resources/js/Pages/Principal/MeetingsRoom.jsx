import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import MeetingsRoomWorkspace from '../../Components/PrincipalDashboard/MeetingsRoom/MeetingsRoomWorkspace';

export default function MeetingsRoom({ schoolName, statuses }) {
  return (
    <PrincipalLayout>
      <Head title="غرفة الاجتماعات الافتراضية" />
      <MeetingsRoomWorkspace schoolName={schoolName} statuses={statuses} />
    </PrincipalLayout>
  );
}
