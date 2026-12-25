import { PrinterIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useSchoolStampSelector } from '../../../hooks/useSchoolStampSelector';
import SchoolStampSelector from '../../Common/SchoolStampSelector';

export default function ProfessionalBagPrintModal({
    open,
    schoolName = '',
    items = [],
    stats = {},
    sectionLabel = 'جميع المحاور الثلاثة',
    onClose,
}) {
    const {
        schoolOptions,
        selectedKey,
        setSelectedKey,
        activeSchoolName,
        activeStampSrc: stampSrc,
        signatureSrc,
    } = useSchoolStampSelector(schoolName);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 print:static print:bg-transparent print:p-0">
            <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl print:max-h-none print:border-0 print:shadow-none print:overflow-visible">
                {/* Fixed Header */}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 print:hidden">
                    <h3 className="text-sm font-bold">معاينة وطباعة تقرير حقيبة بداية العام والتطوير (A4)</h3>
                    <div className="flex items-center gap-2">
                        <SchoolStampSelector
                            compact
                            schoolOptions={schoolOptions}
                            selectedKey={selectedKey}
                            onChange={(key) => setSelectedKey(key)}
                        />
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                            <XMarkIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Scrollable A4 Body */}
                <div className="min-h-0 flex-1 overflow-y-auto p-6 space-y-5 print:overflow-visible print:p-0">
                    <div className="border-b-2 border-[#1B5E4B] pb-4 text-center">
                        <div className="text-xs font-bold text-[#1B5E4B]">{activeSchoolName}</div>
                        <h2 className="mt-1 text-lg font-extrabold">
                            تقرير حقيبة بداية العام والانضباط الوظيفي والتطوير المهني
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500">
                            <span>النطاق: <strong>{sectionLabel}</strong></span>
                            <span>إجمالي البنود: <strong className="tabular-nums">{items.length}</strong></span>
                            <span>متوسط الإنجاز: <strong className="tabular-nums text-[#1B5E4B]">{stats.avg_completion ?? 0}%</strong></span>
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <p className="py-8 text-center text-xs text-slate-400">لا توجد بنود لعرضها في التقرير.</p>
                    ) : (
                        <table className="w-full border-collapse text-right text-xs">
                            <thead>
                                <tr className="bg-[#EEF5F2] text-[#1B5E4B]">
                                    <th className="border border-slate-300 px-2.5 py-2 font-bold">#</th>
                                    <th className="border border-slate-300 px-2.5 py-2 font-bold">المحور</th>
                                    <th className="border border-slate-300 px-2.5 py-2 font-bold">المستهدف</th>
                                    <th className="border border-slate-300 px-2.5 py-2 font-bold">البند / الخطة</th>
                                    <th className="border border-slate-300 px-2.5 py-2 font-bold text-center">الاستحقاق</th>
                                    <th className="border border-slate-300 px-2.5 py-2 font-bold text-center">الإنجاز</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, idx) => (
                                    <tr key={item.id}>
                                        <td className="border border-slate-300 px-2.5 py-2 font-mono">{idx + 1}</td>
                                        <td className="border border-slate-300 px-2.5 py-2 font-semibold">{item.section_label}</td>
                                        <td className="border border-slate-300 px-2.5 py-2">{item.target_person_name}</td>
                                        <td className="border border-slate-300 px-2.5 py-2">
                                            <div className="font-bold">{item.title}</div>
                                            {item.notes && <div className="mt-0.5 text-[11px] text-slate-500">{item.notes}</div>}
                                        </td>
                                        <td className="border border-slate-300 px-2.5 py-2 text-center font-mono">
                                            {item.due_date || '—'}
                                        </td>
                                        <td className="border border-slate-300 px-2.5 py-2 text-center font-mono font-bold text-[#1B5E4B]">
                                            {item.completion_pct}%
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {/* Official Stamp & Principal Signature Footer */}
                    <div className="flex items-start justify-between gap-4 border-t border-slate-200 pt-5">
                        <div className="min-w-[140px] text-center">
                            <div className="mb-1 text-xs font-bold text-slate-700">الختم الرسمي</div>
                            {stampSrc ? (
                                <img src={stampSrc} alt="الختم الرسمي" className="mx-auto h-16 object-contain opacity-90" />
                            ) : (
                                <div className="h-12" />
                            )}
                        </div>
                        <div className="min-w-[160px] text-center">
                            <div className="mb-1 text-xs font-bold text-slate-700">اعتماد مدير المدرسة</div>
                            {signatureSrc ? (
                                <img src={signatureSrc} alt="توقيع مدير المدرسة" className="mx-auto h-14 object-contain" />
                            ) : (
                                <div className="h-12" />
                            )}
                            <div className="text-xs font-bold text-slate-900">{auth?.user?.name || ''}</div>
                        </div>
                    </div>
                </div>

                {/* Fixed Footer */}
                <div className="flex shrink-0 justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3.5 print:hidden">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                        إغلاق
                    </button>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B5E4B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#154A3B] cursor-pointer"
                    >
                        <PrinterIcon className="h-4 w-4" />
                        <span>طباعة التقرير A4</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
