import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import WhatsAppHubWorkspace from '../../Components/PrincipalDashboard/WhatsApp/WhatsAppHubWorkspace';

export default function WhatsAppHub({
  schoolName,
  gowaConfigured,
  teachers,
  students,
  memberCounts,
  messageTypes,
  targetTypes,
}) {
  return (
    <PrincipalLayout>
      <Head title="واتساب المدرسة والإشعارات (QR)" />
      <WhatsAppHubWorkspace
        schoolName={schoolName}
        gowaConfigured={gowaConfigured}
        teachers={teachers}
        students={students}
        memberCounts={memberCounts}
        messageTypes={messageTypes}
        targetTypes={targetTypes}
      />
    </PrincipalLayout>
  );
}
