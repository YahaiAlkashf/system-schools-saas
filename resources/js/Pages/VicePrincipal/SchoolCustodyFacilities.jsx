import { Head } from '@inertiajs/react';
import VicePrincipalLayout from '../../Layouts/VicePrincipalLayout';
import FormsWorkspace from '../../Components/PrincipalDashboard/FormEngine/FormsWorkspace';
import { VP_SCHOOL_CUSTODY_SCHEMAS } from '../../Components/VicePrincipalDashboard/Forms/vpOperationalSchemas';

export default function SchoolCustodyFacilities() {
  return (
    <VicePrincipalLayout>
      <Head title="العُهد والمبنى والصيانة - لوحة الوكيل" />
      <FormsWorkspace
        pageTitle="العُهد والمبنى والصيانة"
        pageSubtitle="تسليم وجرد العُهد والأجهزة، الصيانة الوقائية وجاهزية المبنى، وإحالة المعاملات لإدارة التعليم"
        schemas={VP_SCHOOL_CUSTODY_SCHEMAS}
        apiBase="/vice-principal/forms"
        filterBySchemaKeys
        submitForApprovalMode
        disableAutoCustomFetch
      />
    </VicePrincipalLayout>
  );
}
