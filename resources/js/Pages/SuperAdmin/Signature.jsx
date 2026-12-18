import { Head } from '@inertiajs/react';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import OwnerSignaturePad from '../../Components/SuperAdminDashboard/Signature/OwnerSignaturePad';

export default function Signature({ signatureData, ownerName }) {
    return (
        <SuperAdminLayout>
            <Head title="توقيع المالك الإلكتروني" />
            <OwnerSignaturePad signatureData={signatureData} ownerName={ownerName} />
        </SuperAdminLayout>
    );
}
