import { Head } from '@inertiajs/react';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import WhatsAppHubWorkspace from '../../Components/PrincipalDashboard/WhatsApp/WhatsAppHubWorkspace';

export default function WhatsAppHub({
  schoolName,
  evolutionConfigured,
  teachers,
  students,
  messageTypes,
  targetTypes,
}) {
  return (
    <PrincipalLayout>
      <Head title="واتساب المدرسة والإشعارات (QR)" />
      <WhatsAppHubWorkspace
        schoolName={schoolName}
        evolutionConfigured={evolutionConfigured}
        teachers={teachers}
        students={students}
        messageTypes={messageTypes}
        targetTypes={targetTypes}
      />
    </PrincipalLayout>
  );
}
