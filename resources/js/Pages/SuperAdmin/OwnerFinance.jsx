import { Head } from '@inertiajs/react';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import OwnerFinanceWorkspace from '../../Components/SuperAdminDashboard/OwnerFinance/OwnerFinanceWorkspace';

export default function OwnerFinance() {
    return (
        <SuperAdminLayout>
            <Head title="المبيعات والأرباح والمالية" />
            <OwnerFinanceWorkspace />
        </SuperAdminLayout>
    );
}
