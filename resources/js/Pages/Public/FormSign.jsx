import { useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';

export default function FormSign({ signatureRequest }) {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [statementText, setStatementText] = useState(signatureRequest.statement_text || '');
  const [submitting, setSubmitting] = useState(false);
  const [signed, setSigned] = useState(signatureRequest.already_signed);
  const [feedback, setFeedback] = useState(null);

  const getCoords = (e) => {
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
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1B5E4B';
    setDrawing(true);
  };

  const draw = (e) => {
    if (!drawing) return;
    if (e.cancelable) e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  };

  const endDraw = () => setDrawing(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasStroke) {
      setFeedback({ kind: 'error', text: 'يرجى التوقيع اليدوي داخل المربع قبل الإرسال.' });
      return;
    }
    setSubmitting(true);
    try {
      const signatureData = canvasRef.current.toDataURL('image/png');
      const { data } = await axios.post(`/forms/sign/${signatureRequest.token}`, {
        statement_text: statementText,
        signature_data: signatureData,
      });
      setSigned(true);
      setFeedback({ kind: 'success', text: data.message });
    } catch (err) {
      setFeedback({ kind: 'error', text: err.response?.data?.message || 'تعذّر إرسال التوقيع.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head title={`توقيع وإفادة — ${signatureRequest.title}`} />
      <div dir="rtl" className="min-h-screen bg-[#F7F9FB] py-10 px-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white border border-[#E2E6EC] rounded-2xl shadow-sm p-6 space-y-5">
          <div className="text-center border-b pb-4">
            <div className="text-xs font-bold text-[#1B5E4B]">{signatureRequest.school_name}</div>
            <h1 className="text-lg font-extrabold text-[#1A202C] mt-1">{signatureRequest.title}</h1>
            <div className="text-xs text-[#5A6577] mt-1">المستفيد: <strong>{signatureRequest.recipient_name}</strong></div>
          </div>

          {signatureRequest.document_summary && (
            <div className="rounded-xl bg-[#FAFBFC] border p-4 text-xs leading-relaxed text-[#1A202C] whitespace-pre-line">
              {signatureRequest.document_summary}
            </div>
          )}

          {feedback && (
            <div className={`px-4 py-3 rounded-lg text-xs font-bold border ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
              {feedback.text}
            </div>
          )}

          {signed ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-1">
              <div className="text-sm font-extrabold text-emerald-800">تم اعتماد إفادتك وتوقيعك بنجاح ✓</div>
              <div className="text-xs text-emerald-700">تم إرسال المستند الموقّع تلقائياً إلى إدارة المدرسة.</div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">الإفادة / الملاحظات *</label>
                <textarea
                  rows={3}
                  required
                  value={statementText}
                  onChange={(e) => setStatementText(e.target.value)}
                  placeholder="اكتب إفادتك أو تأكيد اطلاعك هنا..."
                  className="w-full rounded-xl border border-[#D4DAE2] text-xs p-3"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold">التوقيع اليدوي الإلكتروني *</label>
                  <button type="button" onClick={clearCanvas} className="text-[11px] font-bold text-rose-600 hover:underline">
                    مسح التوقيع
                  </button>
                </div>
                <canvas
                  ref={canvasRef}
                  width={440}
                  height={160}
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={endDraw}
                  onMouseLeave={endDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={endDraw}
                  className="w-full h-40 rounded-xl border-2 border-dashed border-[#1B5E4B] bg-[#FAFBFC] touch-none cursor-crosshair"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-sm font-bold disabled:opacity-60"
              >
                {submitting ? 'جاري الإرسال...' : 'اعتماد وإرسال الإفادة والتوقيع'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
