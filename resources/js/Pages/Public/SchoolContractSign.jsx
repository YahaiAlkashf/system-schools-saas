import React, { useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { CheckBadgeIcon, DocumentCheckIcon } from '@heroicons/react/24/outline';

export default function SchoolContractSign({ contract: initialContract, isExpired, ownerSignature = null, ownerName = 'مالك المنصة' }) {
    const [contract, setContract] = useState(initialContract);
    const [signing, setSigning] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [hasDrawn, setHasDrawn] = useState(false);
    const canvasRef = useRef(null);
    const drawingRef = useRef(false);

    const getPos = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
        const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY,
        };
    };

    const startDraw = (e) => {
        if (e.cancelable) e.preventDefault();
        drawingRef.current = true;
        const ctx = canvasRef.current.getContext('2d');
        const { x, y } = getPos(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#1B5E4B';
        setHasDrawn(true);
    };

    const draw = (e) => {
        if (!drawingRef.current) return;
        if (e.cancelable) e.preventDefault();
        const ctx = canvasRef.current.getContext('2d');
        const { x, y } = getPos(e);
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#1B5E4B';
        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const endDraw = () => {
        drawingRef.current = false;
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        setHasDrawn(false);
    };

    const handleSign = async () => {
        setError('');
        if (!hasDrawn) {
            setError('يرجى رسم توقيعك داخل المربع قبل الاعتماد.');
            return;
        }
        setSigning(true);
        try {
            const signatureData = canvasRef.current.toDataURL('image/png');
            const res = await axios.post(`/contracts/sign/${contract.token}`, {
                signature_data: signatureData,
            });
            setMessage(res.data.message);
            setContract((c) => ({
                ...c,
                status: 'signed',
                signed_at: res.data.signed_at,
                signature_data: signatureData,
            }));
        } catch (err) {
            setError(err.response?.data?.message || 'تعذر توثيق التوقيع.');
        } finally {
            setSigning(false);
        }
    };

    return (
        <div dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800">
            <Head title={`توقيع العقد — ${contract.contract_number}`} />

            <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                <div className="bg-[#1B5E4B] p-6 text-white">
                    <div className="flex items-center gap-3">
                        <DocumentCheckIcon className="h-8 w-8 text-emerald-200" />
                        <div>
                            <div className="text-xs text-emerald-100">عقد اشتراك إلكتروني مجمد — منصة مِدراك</div>
                            <h1 className="text-lg font-bold">{contract.contract_number} — {contract.school_name}</h1>
                        </div>
                    </div>
                </div>

                <div className="space-y-5 p-6">
                    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
                        <div>
                            <div className="text-slate-400">نوع التعليم</div>
                            <div className="font-bold">{contract.education_type_label}</div>
                        </div>
                        <div>
                            <div className="text-slate-400">الباقة</div>
                            <div className="font-bold">{contract.plan_name}</div>
                        </div>
                        <div>
                            <div className="text-slate-400">الإجمالي</div>
                            <div className="font-bold text-[#1B5E4B]">{contract.gross_amount} ر.س</div>
                        </div>
                        <div>
                            <div className="text-slate-400">المدير</div>
                            <div className="font-bold">{contract.principal_name}</div>
                        </div>
                    </div>

                    <div className="whitespace-pre-line rounded-2xl border border-slate-200 p-5 text-sm leading-loose text-slate-700">
                        {contract.rendered_body}
                    </div>

                    {message && (
                        <div className="rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">{message}</div>
                    )}
                    {error && (
                        <div className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-800">{error}</div>
                    )}

                    {contract.status === 'signed' ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl bg-emerald-50 p-5 text-center">
                            <div className="space-y-2">
                                <div className="text-xs font-bold text-[#1B5E4B]">توقيع المالك ({ownerName})</div>
                                {ownerSignature ? (
                                    <img src={ownerSignature} alt="توقيع المالك" className="mx-auto h-20 rounded-xl border border-emerald-200 bg-white p-2 object-contain" />
                                ) : (
                                    <div className="py-6 text-xs text-slate-400">معتمد من إدارة المنصة</div>
                                )}
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-800">
                                    <CheckBadgeIcon className="h-4 w-4" />
                                    توقيع مدير المدرسة ({contract.signed_at})
                                </div>
                                {contract.signature_data && (
                                    <img src={contract.signature_data} alt="التوقيع الإلكتروني" className="mx-auto h-20 rounded-xl border border-emerald-200 bg-white p-2 object-contain" />
                                )}
                            </div>
                        </div>
                    ) : isExpired ? (
                        <div className="rounded-2xl bg-rose-50 p-4 text-center text-sm font-bold text-rose-700">
                            انتهت صلاحية رابط التوقيع لهذا العقد. يرجى التواصل مع إدارة المنصة.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-stretch">
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 text-center flex flex-col justify-center space-y-2">
                                <div className="text-xs font-bold text-[#1B5E4B]">توقيع المالك ({ownerName})</div>
                                {ownerSignature ? (
                                    <img src={ownerSignature} alt="توقيع المالك" className="mx-auto h-24 rounded-xl border border-emerald-200 bg-white p-2 object-contain" />
                                ) : (
                                    <div className="py-6 text-xs text-slate-400">معتمد إلكترونياً من إدارة المنصة</div>
                                )}
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold text-slate-700">توقيع مدير المدرسة:</label>
                                    <button type="button" onClick={clearCanvas} className="text-xs font-bold text-rose-600 underline">
                                        مسح التوقيع
                                    </button>
                                </div>
                                <canvas
                                    ref={canvasRef}
                                    width={400}
                                    height={140}
                                    onMouseDown={startDraw}
                                    onMouseMove={draw}
                                    onMouseUp={endDraw}
                                    onMouseLeave={endDraw}
                                    onTouchStart={startDraw}
                                    onTouchMove={draw}
                                    onTouchEnd={endDraw}
                                    className="w-full cursor-crosshair rounded-2xl border-2 border-dashed border-[#1B5E4B]/50 bg-slate-50 touch-none"
                                />
                                <button
                                    type="button"
                                    onClick={handleSign}
                                    disabled={signing}
                                    className="w-full rounded-2xl bg-[#1B5E4B] py-2.5 text-sm font-bold text-white hover:bg-[#154A3B] disabled:opacity-50"
                                >
                                    {signing ? 'جاري التوثيق...' : 'اعتماد وتوقيع العقد إلكترونياً'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
