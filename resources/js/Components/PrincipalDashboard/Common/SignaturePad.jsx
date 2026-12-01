import { useRef, useState, useEffect, useCallback } from 'react';

export default function SignaturePad({
  onChange,
  onSave,
  saving = false,
  saveLabel = 'حفظ التوقيع',
  height = 170,
  compact = false,
}) {
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);
  const currentStrokeRef = useRef([]);
  const isDrawingRef = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    const width = Math.max(Math.floor(rect.width), 280);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;
  }, [height]);

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.4;

    strokesRef.current.forEach((stroke) => {
      if (stroke.length === 0) return;
      ctx.beginPath();
      if (stroke.length === 1) {
        ctx.arc(stroke[0].x, stroke[0].y, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
      } else {
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (let i = 1; i < stroke.length; i++) {
          const midX = (stroke[i - 1].x + stroke[i].x) / 2;
          const midY = (stroke[i - 1].y + stroke[i].y) / 2;
          ctx.quadraticCurveTo(stroke[i - 1].x, stroke[i - 1].y, midX, midY);
        }
        const last = stroke[stroke.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }
    });
  }, []);

  useEffect(() => {
    setupCanvas();
    const handleResize = () => {
      setupCanvas();
      redrawAll();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setupCanvas, redrawAll]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const emitDataUrl = () => {
    if (!canvasRef.current) return null;
    if (strokesRef.current.length === 0) {
      onChange?.(null);
      return null;
    }
    const url = canvasRef.current.toDataURL('image/png');
    onChange?.(url);
    return url;
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPoint(e);
    currentStrokeRef.current = [pt];
    strokesRef.current.push(currentStrokeRef.current);
    setHasInk(true);
    redrawAll();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const pt = getPoint(e);
    currentStrokeRef.current.push(pt);
    redrawAll();
  };

  const handlePointerUp = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    isDrawingRef.current = false;
    currentStrokeRef.current = [];
    emitDataUrl();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    setHasInk(strokesRef.current.length > 0);
    redrawAll();
    emitDataUrl();
  };

  const handleClear = () => {
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setHasInk(false);
    redrawAll();
    onChange?.(null);
  };

  const handleSaveClick = () => {
    if (!hasInk || !canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    onSave?.(dataUrl);
  };

  return (
    <div className="space-y-2">
      <div className="relative rounded-md border border-dashed border-[#94A3B8] dark:border-[#3A414A] bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          style={{ height: `${height}px` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="w-full block touch-none cursor-crosshair"
        />
        {!hasInk && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-[#94A3B8] select-none">
            <span className="material-symbols-outlined text-[24px] opacity-60">draw</span>
            <span className="text-[11px] font-medium mt-0.5">ارسم توقيعك هنا بالماوس أو اللمس</span>
          </div>
        )}
        <div className="pointer-events-none absolute bottom-4 left-6 right-6 border-b border-dotted border-[#CBD5E1]" />
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!hasInk}
            onClick={handleUndo}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-[11px] font-semibold text-[#4A5568] dark:text-[#CBD5E1] disabled:opacity-40 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]">undo</span>
            <span>تراجع</span>
          </button>

          <button
            type="button"
            disabled={!hasInk}
            onClick={handleClear}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] hover:bg-[#FEF2F2] dark:hover:bg-[#3B1F22] text-[11px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5] disabled:opacity-40 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px]">ink_eraser</span>
            <span>مسح</span>
          </button>
        </div>

        {onSave && (
          <button
            type="button"
            disabled={!hasInk || saving}
            onClick={handleSaveClick}
            className={`inline-flex items-center gap-1.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] dark:hover:bg-[#24735B] text-white font-semibold disabled:opacity-40 cursor-pointer ${
              compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-1.5 text-xs'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">check</span>
            <span>{saving ? 'جاري الحفظ...' : saveLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
