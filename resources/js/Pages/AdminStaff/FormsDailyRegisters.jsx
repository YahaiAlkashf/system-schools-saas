import { Head } from '@inertiajs/react';
import AdminStaffLayout from '../../Layouts/AdminStaffLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { ADMIN_DAILY_REGISTERS_SCHEMAS } from '../../Components/AdminStaffDashboard/Forms/adminStaffSchemas';

export default function FormsDailyRegisters() {
  return (
    <AdminStaffLayout>
      <Head title="السجلات الإدارية اليومية - حقيبة المساعد الإداري" />
      <FormsWorkspace
        pageTitle="السجلات الإدارية اليومية"
        pageSubtitle="الصادر والوارد العام، سجل الزوار والمراجعين، العهد والأدوات، الصيانة والمرافق، محاضر الاجتماعات، والمراسلات الإلكترونية"
        schemas={ADMIN_DAILY_REGISTERS_SCHEMAS}
        apiBase="/admin-staff/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </AdminStaffLayout>
  );
}
