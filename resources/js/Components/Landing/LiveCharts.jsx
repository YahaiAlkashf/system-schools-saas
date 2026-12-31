import { useEffect, useRef, useState } from 'react';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** رسم خطي حيّ: تتدفق نقاط جديدة باستمرار، وعند تمرير الماوس تظهر قيمة النقطة */
export function LiveLine({ base = 80, spread = 12, min = 40, max = 100, unit = '%', label }) {
  const N = 22;
  const W = 360, H = 120, PAD = 8;
  const [pts, setPts] = useState(() => {
    let v = base; return Array.from({ length: N + 2 }, () => (v = clamp(v + (Math.random() - 0.5) * spread, min, max)));
  });
  const [phase, setPhase] = useState(0);
  const [hover, setHover] = useState(null);
  const svgRef = useRef(null);
  const state = useRef({ pts, phase: 0 });

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, last = performance.now();
    const loop = (now) => {
      const dt = now - last; last = now;
      const s = state.current;
      if (!reduce) s.phase += dt / 900;
      if (s.phase >= 1) {
        s.phase -= 1;
        const nxt = clamp(s.pts[s.pts.length - 1] + (Math.random() - 0.5) * spread, min, max);
        s.pts = [...s.pts.slice(1), nxt];
        setPts(s.pts);
      }
      setPhase(s.phase);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [spread, min, max]);

  const dx = (W - PAD * 2) / (N - 1);
  const X = (i) => PAD + (i - phase) * dx;
  const Y = (v) => H - PAD - ((v - min) / (max - min)) * (H - PAD * 2);
  const coords = pts.map((v, i) => [X(i), Y(v)]);
  let d = `M ${coords[0][0]} ${coords[0][1]}`;
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1], [x1, y1] = coords[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  const area = `${d} L ${coords[coords.length - 1][0]} ${H} L ${coords[0][0]} ${H} Z`;

  const onMove = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    let best = 0, bd = 1e9;
    coords.forEach(([cx], i) => { const dd = Math.abs(cx - x); if (dd < bd && cx >= 0 && cx <= W) { bd = dd; best = i; } });
    setHover(best);
  };
  const hv = hover != null && coords[hover] ? { x: coords[hover][0], y: coords[hover][1], v: pts[hover] } : null;
  const cur = pts[N - 1];

  return (
    <div>
      <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1">
        <span className="inline-flex items-center gap-2">
          <i className="w-2 h-2 rounded-full bg-[var(--green)] animate-pulse" />{label}
        </span>
        <span className="font-semibold text-[var(--green)] tabular-nums">{cur.toFixed(1)}{unit}</span>
      </div>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto cursor-crosshair" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={label}>
        <defs>
          <linearGradient id="lg-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1F5C45" stopOpacity=".18" /><stop offset="1" stopColor="#1F5C45" stopOpacity="0" />
          </linearGradient>
          <clipPath id="lg-clip"><rect x="0" y="0" width={W} height={H} /></clipPath>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#DDD8CB" strokeDasharray="3 5" />)}
        <g clipPath="url(#lg-clip)">
          <path d={area} fill="url(#lg-area)" />
          <path d={d} fill="none" stroke="#1F5C45" strokeWidth="2.2" strokeLinecap="round" />
          {hv && (
            <g>
              <line x1={hv.x} x2={hv.x} y1="0" y2={H} stroke="#B7893B" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx={hv.x} cy={hv.y} r="4.5" fill="#fff" stroke="#B7893B" strokeWidth="2" />
            </g>
          )}
        </g>
      </svg>
      <div className="h-6 text-xs text-[var(--muted)] tabular-nums">
        {hv ? <span className="inline-block px-2 py-0.5 rounded bg-[#F7EDD7] text-[#6B4A0E]">القيمة: {hv.v.toFixed(1)}{unit}</span> : 'مرّر المؤشر على الرسم لعرض القيم'}
      </div>
    </div>
  );
}

/** أعمدة تتغير قيمها كل بضع ثوانٍ، وتُظهر القيمة عند التمرير */
export function LiveBars({ labels, base = 70, spread = 25, min = 20, max = 100 }) {
  const gen = () => labels.map(() => Math.round(clamp(base + (Math.random() - 0.5) * spread * 2, min, max)));
  const [vals, setVals] = useState(gen);
  const [hi, setHi] = useState(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setVals(gen()), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <div>
      <div className="flex items-end gap-2 h-28" onMouseLeave={() => setHi(null)}>
        {vals.map((v, i) => (
          <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-1 cursor-pointer" onMouseEnter={() => setHi(i)}>
            <span className={`text-[10px] tabular-nums transition-opacity ${hi === i ? 'opacity-100 text-[var(--green)] font-semibold' : 'opacity-0'}`}>{v}</span>
            <div className="w-full rounded-t-md transition-all duration-1000 ease-out" style={{ height: `${v}%`, background: hi === i ? '#B7893B' : '#1F5C45', opacity: hi === null || hi === i ? 1 : 0.55 }} />
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-2">
        {labels.map((l) => <span key={l} className="flex-1 text-center text-[10px] text-[var(--muted)]">{l}</span>)}
      </div>
    </div>
  );
}

/** حلقة نسبة تتحرك قيمتها بهدوء */
export function LiveRing({ value, label }) {
  const [v, setV] = useState(value);
  useEffect(() => { setV(value); }, [value]);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setV(clamp(value + (Math.random() - 0.5) * 4, 0, 100)), 2200);
    return () => clearInterval(t);
  }, [value]);
  const R = 34, C = 2 * Math.PI * R;
  return (
    <div className="flex items-center gap-4">
      <svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label={`${label} ${Math.round(v)}%`}>
        <circle cx="42" cy="42" r={R} fill="none" stroke="#E4EEE8" strokeWidth="8" />
        <circle cx="42" cy="42" r={R} fill="none" stroke="#1F5C45" strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)} transform="rotate(-90 42 42)" style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
        <text x="42" y="47" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1B2A24">{Math.round(v)}%</text>
      </svg>
      <div className="text-sm text-[var(--muted)]">{label}</div>
    </div>
  );
}
