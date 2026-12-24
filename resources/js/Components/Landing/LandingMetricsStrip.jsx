const METRICS = [
  {
    value: '12',
    label: 'حقيبة تنظيمية',
    desc: 'تغطي التشغيل والأكاديمية والمالية',
  },
  {
    value: '52',
    label: 'مؤشر تقويم ذاتي',
    desc: 'مربوطة مباشرة بالشواهد اليومية',
  },
  {
    value: '17',
    label: 'محور صندوق مدرسي',
    desc: 'بنود إيراد ومصروف وفق النماذج المعتمدة',
  },
  {
    value: 'QR + WA',
    label: 'ربط جاهز مع واتساب وQR',
    desc: 'إشعارات فورية وجرد أصول ميداني',
  },
];

export default function LandingMetricsStrip() {
  return (
    <section className="bg-white border-b border-[#DCE3DE]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {METRICS.map((item, idx) => {
            const isTopRowMobile = idx < 2;
            const isRightColMobile = idx % 2 === 0; // In RTL, even index is right column
            const isLastDesktop = idx === METRICS.length - 1;

            return (
              <div
                key={item.label}
                className={[
                  'py-7 px-4 lg:px-6 flex flex-col gap-1 border-[#DCE3DE]',
                  isTopRowMobile ? 'border-b lg:border-b-0' : '',
                  isRightColMobile ? 'border-l' : '',
                  !isLastDesktop ? 'lg:border-l' : 'lg:border-l-0',
                ].join(' ')}
              >
                <span className="text-2xl font-semibold text-[#0F4C35] tabular-nums">
                  {item.value}
                </span>
                <span className="text-base font-semibold text-[#14211C]">{item.label}</span>
                <span className="text-sm text-[#526059]">{item.desc}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
