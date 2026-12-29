import React from 'react';
import { Head } from '@inertiajs/react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import SpecialistRecordsPanel from '../../Components/TeacherDashboard/SpecialistRecordsPanel';

export default function TeacherSpecialistBag({ staffType }) {
    return (
        <TeacherLayout>
            <Head title={`حقيبتي التخصصية — ${staffType.bag_label}`} />
            <SpecialistRecordsPanel staffType={staffType} />
        </TeacherLayout>
    );
}
