import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import VicePrincipalSettingsWorkspace from '../../Components/VicePrincipalDashboard/Settings/VicePrincipalSettingsWorkspace';

export default function Settings({ signatureData, hasSchoolStamp, schoolName }) {
  return (
    <VicePrincipalLayout>
      <Head title="إعدادات التوقيع اليدوي — وكيل المدرسة" />
      <VicePrincipalSettingsWorkspace
        initialSignature={signatureData}
        hasSchoolStamp={hasSchoolStamp}
        schoolName={schoolName}
      />
    </VicePrincipalLayout>
  );
}
