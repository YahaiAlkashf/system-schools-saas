import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Icon, Num } from './fx';
import HeroBackground from './HeroBackground';
import { LiveLine, LiveBars, LiveRing } from './LiveCharts';

const DAYS = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];

const VIEWS = [
  {
    key: 'ops',
    label: 'غرفة العمليات',
    title: 'غرفة العمليات اليومية',
    kpis: [['97.8%', 'الحضور اليومي'], ['3', 'تنبيهات «نَبِّهْ»'], ['4', 'اعتمادات بانتظار القائد']],
    line: { label: 'نسبة الحضور اللحظية', base: 94, spread: 5, min: 80, max: 100, unit: '%' },
    bars: { title: 'الحضور خلال الأسبوع', base: 88, spread: 8, min: 60 },
    ring: [92, 'مؤشر الحاكم الذكي'],
  },
  {
    key: 'fund',
    label: 'الصندوق المدرسي',
    title: 'الصندوق المدرسي والأصول',
    kpis: [['48,250', 'الرصيد (ر.س)'], ['128', 'سنداً صادراً'], ['312', 'أصلاً بـ QR']],
    line: { label: 'حركة الصندوق (ألف ر.س)', base: 50, spread: 8, min: 30, max: 70, unit: 'k' },
    bars: { title: 'السندات خلال الأسبوع', base: 55, spread: 30, min: 15 },
    ring: [88, 'اكتمال التوثيق المالي'],
  },
  {
    key: 'eval',
    label: 'التقويم والاعتماد',
    title: 'ملف الاعتماد والتقويم الذاتي',
    kpis: [['52', 'مؤشر تقويم'], ['94.2%', 'جاهزية الشواهد'], ['23', 'في المصفوفة']],
    line: { label: 'تراكم الشواهد المعتمدة', base: 78, spread: 6, min: 55, max: 100, unit: '%' },
    bars: { title: 'شواهد جديدة خلال الأسبوع', base: 60, spread: 30, min: 20 },
    ring: [94, 'جاهزية ملف الاعتماد'],
  },
];

function Preview() {
  const [i, setI] = useState(0);
  const v = VIEWS[i];
  return (
    <div className="card overflow-hidden shadow-[0_24px_48px_-32px_rgba(27,42,36,.4)]">
      <div className="flex gap-2 p-3 border-b border-[var(--line)] bg-[var(--bg)] overflow-x-auto" role="tablist">
        {VIEWS.map((x, idx) => (
          <button key={x.key} role="tab" aria-selected={idx === i} onClick={() => setI(idx)} className="tab px-4 py-2 text-sm font-medium whitespace-nowrap">
            {x.label}
          </button>
        ))}
      </div>

      <div key={v.key} className="p-5 sm:p-6 swap">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">{v.title}</h3>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]"><i className="w-1.5 h-1.5 rounded-full bg-[var(--green)] animate-pulse" />بيانات حيّة توضيحية</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-5">
          {v.kpis.map(([val, lab]) => (
            <div key={lab} className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <div className="text-[11px] text-[var(--muted)] leading-5">{lab}</div>
              <div className="mt-0.5 text-xl font-bold text-[var(--green)] tabular-nums"><Num value={val} /></div>
            </div>
          ))}
        </div>

        <LiveLine {...v.line} />

        <div className="mt-4 grid sm:grid-cols-5 gap-5 items-end border-t border-[var(--line)] pt-4">
          <div className="sm:col-span-3">
            <div className="text-xs text-[var(--muted)] mb-2">{v.bars.title}</div>
            <LiveBars labels={DAYS} base={v.bars.base} spread={v.bars.spread} min={v.bars.min} />
          </div>
          <div className="sm:col-span-2 sm:pb-6"><LiveRing value={v.ring[0]} label={v.ring[1]} /></div>
        </div>
      </div>
    </div>
  );
}

export default function LandingHero({ auth, onboarding = {}, demoUrl = null }) {
  const href = demoUrl || (auth?.user ? '/subscribe' : '/register');
  const external = Boolean(demoUrl && /^https?:|^mailto:/.test(demoUrl));
  const Cta = external ? 'a' : Link;
  const activation = onboarding.activation_window || 'خلال 48 ساعة عمل';

  return (
    <section className="relative overflow-hidden py-16 lg:py-24 border-b border-[var(--line)]">
      <HeroBackground />
      <div className="relative max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div>
          <span className="eyebrow">نظام التشغيل المدرسي للمدارس في المملكة</span>
          <h1 className="mt-4 text-[34px] leading-[1.45] lg:text-[50px] lg:leading-[1.4] font-bold">
            مدرستك كاملةً، من غرفة عمليات الصباح إلى ملف الاعتماد
          </h1>
          <p className="mt-5 text-base lg:text-lg text-[var(--muted)] max-w-xl leading-8">
            استبدل جداول الإكسل المبعثرة ومجموعات الواتساب المتفرقة بنظام واحد يضبط الحضور والصندوق المدرسي وشواهد التقويم الذاتي في سجل موحّد.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Cta href={href} className="btn btn-primary">احجز عرضاً للمدرسة</Cta>
            <a href="#pricing" className="btn btn-outline">استعرض الباقات</a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--muted)]">
            <li className="inline-flex items-center gap-2"><Icon name="bolt" size={18} className="text-[var(--green)]" />تفعيل {activation}</li>
            <li className="inline-flex items-center gap-2"><Icon name="shield" size={18} className="text-[var(--green)]" />عزل كامل لبيانات كل مدرسة</li>
          </ul>
          <p className="mt-6 text-xs text-[var(--muted)]">حرّك الماوس على الخلفية، أو انقر عليها لإضافة نقاط جديدة.</p>
        </div>

        <Preview />
      </div>
    </section>
  );
}
