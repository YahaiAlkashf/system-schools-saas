const BEFORE_ITEMS = [
  {
    title: 'ملفات مبعثرة وإكسيل يدوي',
    desc: 'تكرار إدخال بيانات الطلاب والكادر في أكثر من ملف دون مرجع موحّد.',
  },
  {
    title: 'تضارب حجوزات المرافق والمعامل',
    desc: 'تنسيق شفهي أو عبر مجموعات واتساب يؤدي لتداخل حصص النشاط والمختبرات.',
  },
  {
    title: 'استنفار موسمي لجمع شواهد الاعتماد',
    desc: 'البحث عن محاضر ومستندات متفرقة قبل زيارة فرق التقويم والاعتماد.',
  },
];

const AFTER_ITEMS = [
  {
    title: 'سجل موحّد لكل طالب وموظف وأصل',
    desc: 'ترابط تلقائي بين الحضور، السلوك، المالية، والعُهد من مصدر حقيقة واحد.',
  },
  {
    title: 'تقارير ونماذج A4 جاهزة للطباعة والاعتماد',
    desc: 'سندات الصندوق، كشوف الانتظار، ومحاضر اللجان تُصدَّر بالختم والتوقيع بضغطة واحدة.',
  },
  {
    title: 'شواهد منظمة مرتبطة بـ 52 مؤشراً',
    desc: 'كل إجراء يومي يغذّي ملف التقويم الذاتي تلقائياً ليبقى ملف الاعتماد جاهزاً دائماً.',
  },
];

export default function LandingComparison() {
  return (
    <section className="py-20 lg:py-24 border-b border-[#DCE3DE]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-12">
          <span className="text-sm font-medium text-[#0F4C35]">أثر التحول التشغيلي</span>
          <h2 className="text-[28px] leading-[38px] lg:text-[36px] lg:leading-[48px] font-semibold text-[#14211C] mt-2">
            من فوضى الملفات المتفرقة إلى نظام مؤسسي منضبط
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Before Column */}
          <div className="bg-white border border-[#DCE3DE] rounded-lg p-7 lg:p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#DCE3DE]">
              <h3 className="text-xl font-semibold text-[#14211C]">قبل مدراك — التشغيل التقليدي</h3>
              <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#FFEDEA] text-[#690005]">
                تشتت إداري
              </span>
            </div>
            <ul className="flex flex-col gap-4">
              {BEFORE_ITEMS.map((item) => (
                <li key={item.title} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#BA1A1A] text-lg shrink-0 mt-0.5" aria-hidden="true">
                    close
                  </span>
                  <div>
                    <div className="text-base font-semibold text-[#14211C]">{item.title}</div>
                    <p className="text-sm text-[#526059] mt-0.5">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* After Column */}
          <div className="bg-white border border-[#0F4C35] rounded-lg p-7 lg:p-8 flex flex-col gap-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#DCE3DE]">
              <h3 className="text-xl font-semibold text-[#0F4C35]">مع مدراك — نظام تشغيل موحّد</h3>
              <span className="text-xs font-medium px-2.5 py-1 rounded bg-[#E6F0EC] text-[#0F4C35]">
                انضباط مؤسسي
              </span>
            </div>
            <ul className="flex flex-col gap-4">
              {AFTER_ITEMS.map((item) => (
                <li key={item.title} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[#0F4C35] text-lg shrink-0 mt-0.5" aria-hidden="true">
                    check_circle
                  </span>
                  <div>
                    <div className="text-base font-semibold text-[#14211C]">{item.title}</div>
                    <p className="text-sm text-[#526059] mt-0.5">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
