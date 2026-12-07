import { Head } from '@inertiajs/react';
import CounselorLayout from '../../Layouts/CounselorLayout';
import CounselorSettingsWorkspace from '../../Components/CounselorDashboard/Settings/CounselorSettingsWorkspace';

export default function Settings({ signatureData, hasSchoolStamp, schoolName }) {
  return (
    <CounselorLayout>
      <Head title="إعدادات التوقيع اليدوي - لوحة الموجّه الطلابي" />
      <CounselorSettingsWorkspace
        signatureData={signatureData}
        hasSchoolStamp={hasSchoolStamp}
        schoolName={schoolName}
      />
    </CounselorLayout>
  );
}
