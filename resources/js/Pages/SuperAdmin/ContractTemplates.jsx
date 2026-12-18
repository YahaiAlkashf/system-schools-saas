import { Head } from '@inertiajs/react';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import ContractTemplatesWorkspace from '../../Components/SuperAdminDashboard/Contracts/ContractTemplatesWorkspace';

export default function ContractTemplates(props) {
    return (
        <SuperAdminLayout>
            <Head title="مسودة العقد الإلكتروني والعقود" />
            <ContractTemplatesWorkspace {...props} />
        </SuperAdminLayout>
    );
}
