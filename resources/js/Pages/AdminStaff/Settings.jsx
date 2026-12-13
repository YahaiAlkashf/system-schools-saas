import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import AdminStaffSettingsWorkspace from '../../Components/AdminStaffDashboard/Settings/AdminStaffSettingsWorkspace';

export default function Settings({ signatureData, hasSchoolStamp, schoolName }) {
  return (
    <AdminStaffLayout>
      <Head title="إعدادات التوقيع اليدوي - حقيبة المساعد الإداري" />
      <AdminStaffSettingsWorkspace
        signatureData={signatureData}
        hasSchoolStamp={hasSchoolStamp}
        schoolName={schoolName}
      />
    </AdminStaffLayout>
  );
}
