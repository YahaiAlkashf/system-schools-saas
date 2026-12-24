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

  const dprRef = useRef(1);
  const logicalSizeRef = useRef({ width: 0, height });

  const configureContext = (ctx, dpr) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0F172A';
    ctx.fillStyle = '#0F172A';
    ctx.lineWidth = 2.4;
  };

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = dprRef.current;
    const { width, height: logicalHeight } = logicalSizeRef.current;
    configureContext(ctx, dpr);
    ctx.clearRect(0, 0, width || canvas.width / dpr, logicalHeight || canvas.height / dpr);

    strokesRef.current.forEach((stroke) => {
      if (stroke.length === 0) return;
      ctx.beginPath();
      if (stroke.length === 1) {
        ctx.arc(stroke[0].x, stroke[0].y, 1.2, 0, Math.PI * 2);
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

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height || height);

    if (
      logicalSizeRef.current.width === nextWidth &&
      logicalSizeRef.current.height === nextHeight &&
      dprRef.current === dpr
    ) {
      return;
    }

    dprRef.current = dpr;
    logicalSizeRef.current = { width: nextWidth, height: nextHeight };
    canvas.width = Math.round(nextWidth * dpr);
    canvas.height = Math.round(nextHeight * dpr);

    const ctx = canvas.getContext('2d');
    configureContext(ctx, dpr);
    redrawAll();
  }, [height, redrawAll]);

  useEffect(() => {
    setupCanvas();
    const canvas = canvasRef.current;
    let observer = null;
    if (canvas && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => setupCanvas());
      observer.observe(canvas);
    }
    window.addEventListener('resize', setupCanvas);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', setupCanvas);
    };
  }, [setupCanvas]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const logicalW = logicalSizeRef.current.width || rect.width;
    const logicalH = logicalSizeRef.current.height || rect.height;
    const scaleX = rect.width > 0 ? logicalW / rect.width : 1;
    const scaleY = rect.height > 0 ? logicalH / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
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
    setupCanvas();
    canvas.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPoint(e);
    currentStrokeRef.current = [pt];
    strokesRef.current.push(currentStrokeRef.current);
    setHasInk(true);

    const ctx = canvas.getContext('2d');
    configureContext(ctx, dprRef.current);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stroke = currentStrokeRef.current;
    const pt = getPoint(e);
    const prev = stroke[stroke.length - 1];
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 0.5) return;

    stroke.push(pt);
    const ctx = canvas.getContext('2d');
    configureContext(ctx, dprRef.current);

    if (stroke.length === 2) {
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    } else if (stroke.length >= 3) {
      const p0 = stroke[stroke.length - 3];
      const p1 = stroke[stroke.length - 2];
      const p2 = pt;
      const mid1X = (p0.x + p1.x) / 2;
      const mid1Y = (p0.y + p1.y) / 2;
      const mid2X = (p1.x + p2.x) / 2;
      const mid2Y = (p1.y + p2.y) / 2;
      ctx.beginPath();
      ctx.moveTo(mid1X, mid1Y);
      ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
      ctx.stroke();
    }
  };

  const handlePointerUp = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    isDrawingRef.current = false;
    currentStrokeRef.current = [];
    redrawAll();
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
