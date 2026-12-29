import React, { useState } from 'react';
import { ClipboardDocumentIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function CrisesTab({ templates, onLogCrisis }) {
    const [busyCode, setBusyCode] = useState(null);
    const [copiedCode, setCopiedCode] = useState(null);

    const handleCopy = (tpl) => {
        navigator.clipboard?.writeText(tpl.text);
        setCopiedCode(tpl.code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleActivate = async (tpl) => {
        setBusyCode(tpl.code);
        try {
            await onLogCrisis({
                template_code: tpl.code,
                title: tpl.title,
                summary: 'تم اعتماد وتعميم القالب الرسمي لمعالجة الأزمة/الشائعة.',
            });
        } finally {
            setBusyCode(null);
        }
    };

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {templates.map((tpl) => (
                <div
                    key={tpl.code}
                    className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-5 shadow-sm dark:border-amber-900/40 dark:bg-[#1E2328]"
                >
                    <div>
                        <div className="flex items-center gap-2">
                            <ExclamationTriangleIcon className="h-5 w-5 text-amber-600" />
                            <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                                {tpl.code}
                            </span>
                            <h3 className="text-xs font-bold text-slate-800 dark:text-white">{tpl.title}</h3>
                        </div>
                        <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-[#14171A] dark:text-slate-300">
                            {tpl.text}
                        </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => handleCopy(tpl)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-[#2B3036] dark:text-slate-200"
                        >
                            <ClipboardDocumentIcon className="h-4 w-4" />
                            {copiedCode === tpl.code ? 'تم النسخ ✓' : 'نسخ النص'}
                        </button>
                        <button
                            type="button"
                            disabled={busyCode === tpl.code}
                            onClick={() => handleActivate(tpl)}
                            className="rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                        >
                            {busyCode === tpl.code ? 'جاري التوثيق...' : 'توثيق تفعيل القالب'}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
