import { useRef, useState } from 'react';
import axios from 'axios';
import { CheckBadgeIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { confirmDialog } from '../../../Context/ConfirmContext';

export default function OwnerSignaturePad({ signatureData: initialSig, ownerName }) {
    const [signatureData, setSignatureData] = useState(initialSig || null);
    const [editing, setEditing] = useState(!initialSig);
    const [hasDrawn, setHasDrawn] = useState(false);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState('');
    const [error, setError] = useState('');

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
        if (!canvasRef.current) return;
        canvasRef.current.getContext('2d').clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        setHasDrawn(false);
    };

    const handleSave = async () => {
        setError('');
        setToast('');
        if (!hasDrawn) {
            setError('يرجى رسم التوقيع داخل المربع قبل الحفظ.');
            return;
        }
        setSaving(true);
        try {
            const dataUrl = canvasRef.current.toDataURL('image/png');
            const res = await axios.post('/super-admin/signature', { signature_data: dataUrl });
            setSignatureData(res.data.signature_data);
            setEditing(false);
            setHasDrawn(false);
            setToast(res.data.message);
        } catch (err) {
            setError(err.response?.data?.message || 'تعذر حفظ التوقيع.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!(await confirmDialog({
            title: 'حذف توقيع المالك',
            message: 'هل أنت متأكد من حذف توقيع المالك المحفوظ؟ لن يظهر تلقائياً في العقود الجديدة حتى تعيد رسمه.',
            confirmText: 'نعم، احذف التوقيع',
            variant: 'danger',
        }))) return;
        await axios.delete('/super-admin/signature');
        setSignatureData(null);
        setEditing(true);
        setToast('تم حذف التوقيع بنجاح.');
    };

    return (
        <div dir="rtl" className="max-w-3xl space-y-6">
            <div className="rounded-2xl bg-[#1B5E4B] p-5 text-white shadow">
                <h1 className="text-lg font-bold">توقيع المالك الإلكتروني (السوبر أدمن)</h1>
                <p className="text-xs text-emerald-100">
                    يُحفظ توقيعك هنا ويظهر تلقائياً في العقود الإلكترونية تحت خانة «توقيع المالك» مع إمكانية تعديله في أي وقت
                </p>
            </div>

            {toast && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">{toast}</div>}
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800">{error}</div>}

            {signatureData && !editing && (
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#1B5E4B]">
                            <CheckBadgeIcon className="h-5 w-5" />
                            التوقيع المعتمد حالياً ({ownerName})
                        </div>
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200">
                                <PencilSquareIcon className="h-4 w-4" /> تعديل التوقيع
                            </button>
                            <button type="button" onClick={handleDelete} className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100">
                                <TrashIcon className="h-4 w-4" /> حذف
                            </button>
                        </div>
                    </div>

                    <div className="flex justify-center rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6">
                        <img src={signatureData} alt="توقيع المالك" className="h-28 object-contain" />
                    </div>
                </div>
            )}

            {editing && (
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-800">ارسم توقيع المالك داخل المربع</span>
                        <button type="button" onClick={clearCanvas} className="text-xs font-bold text-rose-600 underline">مسح</button>
                    </div>

                    <canvas
                        ref={canvasRef}
                        width={600}
                        height={180}
                        onMouseDown={startDraw}
                        onMouseMove={draw}
                        onMouseUp={endDraw}
                        onMouseLeave={endDraw}
                        onTouchStart={startDraw}
                        onTouchMove={draw}
                        onTouchEnd={endDraw}
                        className="w-full cursor-crosshair touch-none rounded-2xl border-2 border-dashed border-[#1B5E4B]/50 bg-slate-50"
                    />

                    <div className="flex justify-end gap-2">
                        {signatureData && (
                            <button type="button" onClick={() => setEditing(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">
                                إلغاء
                            </button>
                        )}
                        <button type="button" onClick={handleSave} disabled={saving} className="rounded-xl bg-[#1B5E4B] px-6 py-2 text-xs font-bold text-white hover:bg-[#154A3B] disabled:opacity-50">
                            {saving ? 'جاري الحفظ...' : 'حفظ توقيع المالك'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
