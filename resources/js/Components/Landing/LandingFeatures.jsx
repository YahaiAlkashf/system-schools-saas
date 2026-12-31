import { useState } from 'react';
import { Reveal, Icon, Num } from './fx';

const STATS = [
  ['12', 'حقيبة تنظيمية'],
  ['52', 'مؤشر تقويم ذاتي'],
  ['17', 'محوراً للصندوق المدرسي'],
  ['42', 'يوماً مهلة تصدير البيانات'],
];

const FEATURES = [
  ['dashboard', 'غرفة العمليات والحاكم الذكي', 'لوحة صباحية تجمع الحضور وحصص الانتظار والتنبيهات الحرجة، مع تصعيد فوري لقائد المدرسة.'],
  ['wallet', 'الصندوق المدرسي', '17 محوراً للإيراد والمصروف، وسندات قبض وصرف جاهزة للطباعة بمقاس A4.'],
  ['qr', 'جرد الأصول بـ QR', 'ملصقات QR وجرد ميداني للعُهد والأصول دون أوراق.'],
  ['bell', 'الإنذار المبكر «نَبِّهْ»', 'رصد أنماط الغياب والتأخر والتراجع الأكاديمي مبكراً مع إحالة منظمة للموجّه.'],
  ['chat', 'واتساب المدرسة', 'إشعارات موثّقة لأولياء الأمور والكادر بدلاً من المجموعات المتفرقة.'],
  ['clipboard', 'التقويم الذاتي والاعتماد', 'ربط الشواهد اليومية بمؤشرات التقويم الـ52 تلقائياً ليكون الملف جاهزاً طوال العام.'],
];

const STEPS = [
  ['تفعيل سريع', 'نجهّز بيئة مدرستك المعزولة ونستورد قوائم الطلاب والفصول والكادر خلال 48 ساعة عمل.'],
  ['تهيئة فريق القيادة', 'جلسة مباشرة لضبط الصلاحيات حسب الدور: مدير، وكيل، موجّه، إداري، معلم.'],
  ['تشغيل يومي منضبط', 'الحضور والصندوق والجدول تعمل من اليوم الأول، وتتحول تلقائياً إلى شواهد اعتماد.'],
];

const BEFORE = ['جداول إكسل مبعثرة بين الأقسام', 'مجموعات واتساب يصعب توثيقها', 'شواهد الاعتماد تُجمع في آخر العام', 'صورة مالية غير واضحة', 'تأخر في اكتشاف الحالات الحرجة'];
const AFTER = ['سجل موحّد لكل الأقسام والأدوار', 'إشعارات موثّقة وقابلة للتتبع', 'شواهد تُبنى تلقائياً كل يوم', 'صندوق مدرسي بسندات A4 معتمدة', 'إنذار مبكر وتصعيد فوري للقيادة'];

function Compare() {
  const [after, setAfter] = useState(true);
  const list = after ? AFTER : BEFORE;
  return (
    <section className="py-20 lg:py-24 border-b border-[var(--line)]">
      <div className="max-w-3xl mx-auto px-5 lg:px-8">
        <Reveal className="text-center">
          <span className="eyebrow">الفرق</span>
          <h2 className="h2 mt-2">قبل مدراك وبعده</h2>
        </Reveal>
        <div className="mt-8 flex justify-center gap-2" role="tablist">
          <button role="tab" aria-selected={!after} onClick={() => setAfter(false)} className="tab px-6 py-2 text-sm font-medium">قبل</button>
          <button role="tab" aria-selected={after} onClick={() => setAfter(true)} className="tab px-6 py-2 text-sm font-medium">بعد</button>
        </div>
        <ul key={String(after)} className="mt-6 card divide-y divide-[var(--line)] swap">
          {list.map((t) => (
            <li key={t} className="flex items-center gap-3 px-5 py-4 text-sm lg:text-base">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center ${after ? 'bg-[var(--green-soft)] text-[var(--green)]' : 'bg-[#F3E4E1] text-[#9B3B2E]'}`}>
                <Icon name={after ? 'check' : 'close'} size={14} />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function LandingFeatures() {
  return (
    <>
      <section className="bg-[var(--card)] border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map(([v, l]) => (
            <div key={l}>
              <div className="text-3xl font-bold text-[var(--green)] tabular-nums"><Num value={v} /></div>
              <div className="text-sm text-[var(--muted)] mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="py-20 lg:py-24 border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">المميزات</span>
            <h2 className="h2 mt-2">كل ما تحتاجه المدرسة في نظام واحد مترابط</h2>
            <p className="mt-3 text-[var(--muted)] leading-8">كل وحدة تغذّي الأخرى، لتحصل على صورة واضحة وحقيقية لمدرستك في أي وقت.</p>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(([icon, t, d], i) => (
              <Reveal key={t} delay={(i % 3) * 70}>
                <div className="card lift p-6 h-full">
                  <span className="w-11 h-11 rounded-lg bg-[var(--green-soft)] text-[var(--green)] flex items-center justify-center"><Icon name={icon} size={22} /></span>
                  <h3 className="mt-4 font-semibold text-lg">{t}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)] leading-7">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="py-20 lg:py-24 bg-[var(--bg-alt)] border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">كيف تعمل</span>
            <h2 className="h2 mt-2">من التسجيل إلى التشغيل في ثلاث خطوات</h2>
          </Reveal>
          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {STEPS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 80}>
                <div className="card p-6 h-full">
                  <div className="text-3xl font-bold text-[var(--sand)] tabular-nums">0{i + 1}</div>
                  <h3 className="mt-3 font-semibold text-lg">{t}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)] leading-7">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Compare />
    </>
  );
}
