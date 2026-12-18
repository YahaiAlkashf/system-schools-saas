import { Head } from '@inertiajs/react';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import TrialsManagerWorkspace from '../../Components/SuperAdminDashboard/Trials/TrialsManagerWorkspace';

export default function Trials({ initialData }) {
    return (
        <SuperAdminLayout>
            <Head title="إدارة الحسابات التجريبية" />
            <TrialsManagerWorkspace initialData={initialData} />
        </SuperAdminLayout>
    );
}
