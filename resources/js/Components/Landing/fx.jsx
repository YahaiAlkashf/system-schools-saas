import { useEffect, useRef, useState } from 'react';

const PATHS = {
  check: 'M20 6 9 17l-5-5',
  close: 'M18 6 6 18M6 6l12 12',
  chevron: 'm6 9 6 6 6-6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  arrow: 'M19 12H5m7-7-7 7 7 7',
  shield: 'M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6z',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
  cloud: 'M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z',
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-3M3 7h16a1 1 0 0 1 1 1v3M16 14h5v-3h-5a1.5 1.5 0 0 0 0 3z',
  qr: 'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM19 15h2v2h-2zM15 19h2v2h-2zM19 19h2v2h-2z',
  bell: 'M10.3 21a2 2 0 0 0 3.4 0M4 17h16c-1.5-1.5-2-3-2-8a6 6 0 0 0-12 0c0 5-.5 6.500-2 8z',
  chat: 'M7.900 20A9 9 0 1 0 4 16.100L2 22z',
  clipboard: 'M8 2h8v4H8zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4',
  play: 'M6 4l14 8-14 8z',
  sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  chart: 'M3 3v18h18M7 15l4-4 3 3 5-6',
  database: 'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.900M16 3.100a4 4 0 0 1 0 7.800',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  verified: 'M22 11.100V12a10 10 0 1 1-5.900-9.100M22 4 12 14l-3-3',
};
const ALIAS = {
  admin_panel_settings: 'users',
  cloud_done: 'cloud',
  download_for_offline: 'download',
};

export function Icon({ name, size = 20, className = '' }) {
  const d = PATHS[ALIAS[name] || name] || PATHS.check;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** ظهور هادئ عند التمرير */
export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); io.disconnect(); }
    }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`rv ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** رقم يعدّ تصاعدياً (يحافظ على النص المحيط مثل % أو ر.س) */
export function Num({ value, duration = 1000 }) {
  const str = String(value);
  const m = str.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
  const ref = useRef(null);
  const [t, setT] = useState(m ? 0 : 1);
  useEffect(() => {
    if (!m || !ref.current) return;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const s = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - s) / duration);
        setT(1 - Math.pow(1 - p, 3));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [str, duration]);
  if (!m) return <span>{str}</span>;
  const target = parseFloat(m[2].replace(/,/g, ''));
  const dec = m[2].includes('.') ? m[2].split('.')[1].length : 0;
  const cur = target * t;
  const txt = m[2].includes(',') ? Math.round(cur).toLocaleString('en-US') : cur.toFixed(dec);
  return <span ref={ref}>{m[1]}{txt}{m[3]}</span>;
}
