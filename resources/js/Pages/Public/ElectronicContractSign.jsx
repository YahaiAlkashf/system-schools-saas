import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { CheckBadgeIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';

export default function ElectronicContractSign({ contract: initialContract }) {
    const [contract, setContract] = useState(initialContract);
    const [signing, setSigning] = useState(false);

    const handleSign = async () => {
        setSigning(true);
        try {
            const res = await axios.post(`/contracts/sign/${contract.signed_token}`);
            setContract((c) => ({ ...c, signed_at: res.data.signed_at }));
        } finally {
            setSigning(false);
        }
    };

    return (
        <div dir="rtl" className="min-h-screen bg-slate-50 px-4 py-10 text-slate-800">
            <Head title={`عقد إلكتروني — ${contract.contract_number}`} />

            <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                <div className="bg-[#1B5E4B] p-6 text-white">
                    <div className="flex items-center gap-3">
                        <DocumentCheckIcon className="h-8 w-8 text-emerald-200" />
                        <div>
                            <div className="text-xs text-emerald-100">عقد اشتراك إلكتروني ملزم — منصة مِدراك</div>
                            <h1 className="text-lg font-bold">{contract.contract_number}</h1>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 p-6 text-sm">
                    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-xs">
                        <div>
                            <span className="text-slate-400">المدرسة: </span>
                            <span className="font-bold">{contract.school_name}</span>
                        </div>
                        <div>
                            <span className="text-slate-400">الممثل النظامي: </span>
                            <span className="font-bold">{contract.principal_name}</span>
                        </div>
                        <div>
                            <span className="text-slate-400">القيمة الإجمالية: </span>
                            <span className="font-bold text-[#1B5E4B]">{contract.total_value} ر.س</span>
                        </div>
                        <div>
                            <span className="text-slate-400">الإضافات: </span>
                            <span className="font-bold">{contract.addons_summary || 'الباقة الأساسية'}</span>
                        </div>
                    </div>

                    <div className="whitespace-pre-line rounded-2xl border border-slate-200 p-4 leading-relaxed text-slate-700">
                        {contract.contract_terms}
                    </div>

                    {contract.signed_at ? (
                        <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-800">
                            <CheckBadgeIcon className="h-6 w-6" />
                            تم توثيق وتوقيع العقد إلكترونياً بتاريخ {contract.signed_at}
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={handleSign}
                            disabled={signing}
                            className="w-full rounded-2xl bg-[#1B5E4B] py-3 text-sm font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                        >
                            {signing ? 'جاري التوثيق...' : 'اعتماد وتوقيع العقد إلكترونياً'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
