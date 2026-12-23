import { useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { CheckCircleIcon, PaperAirplaneIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function TeacherAbsenceInquiry({ inquiry }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [hasSignature, setHasSignature] = useState(false);

  const [excuse, setExcuse] = useState(inquiry.teacher_excuse || '');
  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedAt, setSubmittedAt] = useState(
    inquiry.status !== 'pending_teacher' ? inquiry.teacher_submitted_at || 'تم الاستلام' : null
  );

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) * canvas.width) / rect.width,
      y: ((clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1A202C';
    drawingRef.current = true;
    setHasSignature(true);
  };

  const draw = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!hasSignature) {
      setError('يرجى رسم توقيعك الإلكتروني داخل المربع قبل الإرسال.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('teacher_excuse', excuse);
      formData.append('teacher_signature', canvasRef.current.toDataURL('image/png'));
      if (attachment) {
        formData.append('attachment', attachment);
      }

      const { data } = await axios.post(`/absence-inquiry/${inquiry.token}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmittedAt(data.submitted_at || 'الآن');
    } catch (err) {
      const firstErr =
        err.response?.data?.errors && Object.values(err.response.data.errors)[0]?.[0];
      setError(firstErr || err.response?.data?.message || 'تعذر إرسال العذر، يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F3F5F7] py-8 px-4">
      <Head title={`استفسار غياب / تأخر — ${inquiry.school_name}`} />

      <div className="mx-auto max-w-2xl bg-white rounded-2xl border border-[#E2E6EC] shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-[#1B5E4B] text-white px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-extrabold">{inquiry.school_name}</h1>
              {inquiry.school_meta && <p className="text-xs text-emerald-100 mt-0.5">{inquiry.school_meta}</p>}
            </div>
            <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-mono font-bold">
              {inquiry.inquiry_number}
            </span>
          </div>
          <p className="text-xs text-emerald-50 mt-3">
            نموذج استفسار إلكتروني عن غياب / تأخر معلم
          </p>
        </div>

        {/* Details */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F8FA] border border-[#E2E6EC] text-xs">
            <div>
              <span className="text-[#5A6577] block">اسم المعلم</span>
              <span className="font-bold text-[#1A202C]">{inquiry.teacher_name}</span>
            </div>
            <div>
              <span className="text-[#5A6577] block">نوع الاستفسار</span>
              <span className="font-bold text-[#1B5E4B]">{inquiry.inquiry_type_label}</span>
            </div>
            <div>
              <span className="text-[#5A6577] block">تاريخ الواقعة</span>
              <span className="font-bold text-[#1A202C] font-mono">{inquiry.incident_date}</span>
            </div>
            <div>
              <span className="text-[#5A6577] block">مُرسل الاستفسار</span>
              <span className="font-bold text-[#1A202C]">
                {inquiry.creator_role_label ? `${inquiry.creator_role_label}: ` : ''}
                {inquiry.creator_name}
              </span>
            </div>
            {inquiry.period_number && (
              <div>
                <span className="text-[#5A6577] block">الحصة</span>
                <span className="font-bold text-[#1A202C]">
                  الحصة {inquiry.period_number} {inquiry.subject_name ? `(${inquiry.subject_name})` : ''}
                </span>
              </div>
            )}
            {inquiry.vp_initial_notes && (
              <div className="sm:col-span-2 pt-2 border-t border-[#E2E6EC]">
                <span className="text-[#5A6577] block mb-0.5">ملاحظة وكيل المدرسة</span>
                <p className="text-[#1A202C] font-medium">{inquiry.vp_initial_notes}</p>
              </div>
            )}
          </div>

          {submittedAt ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
              <CheckCircleIcon className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-base font-extrabold text-emerald-900">
                تم استلام عذرك وتوقيعك بنجاح
              </h2>
              <p className="text-xs text-emerald-700">
                تاريخ الإرسال: <span className="font-mono font-bold">{submittedAt}</span> — تم تحويل الرد تلقائياً لوكيل المدرسة للمراجعة والاعتماد.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#1A202C] mb-1.5">
                  كتابة العذر أو التوضيح <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={excuse}
                  onChange={(e) => setExcuse(e.target.value)}
                  placeholder="يرجى كتابة أسباب الغياب أو التأخر بوضوح..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DAE2] bg-white text-sm focus:border-[#1B5E4B] focus:ring-[#1B5E4B]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A202C] mb-1.5">
                  مرفق إثبات / تقرير طبي (اختياري — صورة أو PDF بحد أقصى 4MB)
                </label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                  className="w-full text-xs text-[#4A5568] file:ml-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-[#EEF5F2] file:text-[#1B5E4B] file:font-bold"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#1A202C]">
                    التوقيع الإلكتروني للمعلم <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    مسح التوقيع
                  </button>
                </div>
                <canvas
                  ref={canvasRef}
                  width={560}
                  height={150}
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={stopDraw}
                  onMouseLeave={stopDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={stopDraw}
                  className="w-full h-36 rounded-lg border-2 border-dashed border-[#CBD5E1] bg-[#FAFBFC] touch-none cursor-crosshair"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] disabled:opacity-50 text-white text-sm font-extrabold cursor-pointer"
              >
                <PaperAirplaneIcon className="w-4 h-4" />
                <span>{submitting ? 'جاري إرسال العذر...' : 'إرسال العذر والتوقيع لوكيل المدرسة'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
