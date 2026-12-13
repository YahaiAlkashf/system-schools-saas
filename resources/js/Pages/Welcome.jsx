import { Head, Link } from '@inertiajs/react';
import {
  AcademicCapIcon,
  BuildingLibraryIcon,
  CheckBadgeIcon,
  ClipboardDocumentCheckIcon,
  ShieldCheckIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

const ROLE_PORTALS = [
  { title: 'بوابة مدير المدرسة', desc: 'القيادة المدرسية، 88 نموذجاً رسمياً، الاعتمادات، التميز ETEC، الميزانية، والجدول الذكي.', icon: BuildingLibraryIcon },
  { title: 'بوابة وكيل المدرسة', desc: 'إدارة الجداول وحصص الانتظار، المناوبة اليومية، حجز المعامل، والسلوك والمواظبة.', icon: ClipboardDocumentCheckIcon },
  { title: 'بوابة الموجّه الطلابي', desc: 'حصر الحالات السرية، الجلسات الإرشادية، وبوابة أولياء الأمور للاستمارات الرقمية.', icon: AcademicCapIcon },
  { title: 'بوابة المساعد الإداري', desc: 'بلاغات الصيانة، جرد العُهد، متابعة الخطة التشغيلية والشواهد، والملفات الإدارية.', icon: UserGroupIcon },
];

const ACCREDITATIONS = [
  { title: 'مواءمة الدليل التنظيمي لوزارة التعليم', badge: 'معيار حكومي' },
  { title: 'مجالات التقويم الذاتي (ETEC)', badge: 'التميز المؤسسي' },
  { title: 'التوافق مع تصدير واستيراد نظام نور', badge: 'تكامل بيانات' },
  { title: 'الفوترة الإلكترونية (ZATCA QR)', badge: 'ضريبة 15%' },
];

const FALLBACK_PLANS = [
  {
    id: 'basic',
    name: 'الباقة الأساسية (شهرية)',
    billing_cycle_label: 'شهري',
    price: 299,
    features: ['لوحة مدير المدرسة + 88 نموذجاً رسمياً', 'الجدول المدرسي والانتظار الذكي', 'تصدير التقارير A4 وCSV'],
    is_featured: false,
  },
  {
    id: 'pro',
    name: 'الباقة المتكاملة (سنوية)',
    billing_cycle_label: 'سنوي (12 شهراً)',
    price: 2499,
    features: ['جميع الأدوار (مدير، وكيل، موجه، إداري)', 'التميز المؤسسي ETEC + الاختبارات OMR/QR', 'الميزانية والعُهد QR + الموارد البشرية', 'تحديثات مستمرة ودعم فني أولوية'],
    is_featured: true,
  },
  {
    id: 'private',
    name: 'باقة المدارس الأهلية والعالمية',
    billing_cycle_label: 'نصف سنوي',
    price: 1499,
    features: ['دعم المسارات (حكومي / أهلي / عالمي)', 'بوابة المناهج + قاعة التدريب + الاجتماعات', 'تخصيص هوية المدرسة والأختام الرقمية'],
    is_featured: false,
  },
];

export default function Welcome({ auth, plans = [] }) {
  const displayPlans = plans.length > 0 ? plans : FALLBACK_PLANS;

  return (
    <>
      <Head title="منظومة الإدارة المدرسية الذكية" />
      <div dir="rtl" className="min-h-screen bg-[#F7F9FB] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4]">
        {/* Navbar */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#1C2024]/90 backdrop-blur border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#1B5E4B] text-white flex items-center justify-center font-extrabold">
                م
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">منظومة الإدارة المدرسية الذكية</div>
                <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">حوكمة • تعليم • تميز مؤسسي</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {auth?.user ? (
                <Link href="/dashboard" className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold hover:bg-[#154A3B]">
                  الانتقال إلى لوحة التحكم
                </Link>
              ) : (
                <Link href="/login" className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold hover:bg-[#154A3B]">
                  تسجيل الدخول الموحد
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 text-center space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold">
            <ShieldCheckIcon className="w-4 h-4" />
            <span>متوافقة مع معايير وزارة التعليم وهيئة تقويم التعليم (ETEC)</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight max-w-3xl mx-auto">
            بيئة رقمية متكاملة لقيادة المدرسة الذكية بأعلى معايير الجودة والشفافية
          </h1>
          <p className="text-sm text-[#5A6577] dark:text-[#9AA3AF] max-w-2xl mx-auto leading-relaxed">
            اجمع الجدول المدرسي، 88 نموذجاً رسمياً بالتوقيع والختم، الميزانية والعُهد بـ QR، التميز المؤسسي ETEC، الاختبارات والتصحيح الذكي، والموارد البشرية في منصة واحدة سريعة وآمنة.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href={auth?.user ? '/dashboard' : '/login'} className="px-6 py-3 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-sm font-bold shadow-sm">
              الدخول إلى المنظومة الآن
            </Link>
            <a href="#pricing" className="px-6 py-3 rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-sm font-bold">
              استعراض الباقات والأسعار
            </a>
          </div>
        </section>

        {/* Smart Role Gateway */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-xl font-extrabold text-center mb-6">بوابة الدخول الذكية لأدوار المدرسة</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROLE_PORTALS.map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.title} className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold">{role.title}</h3>
                    <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] leading-relaxed">{role.desc}</p>
                  </div>
                  <Link href={auth?.user ? '/dashboard' : '/login'} className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline">
                    دخول البوابة ←
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Partners & Official Accreditations */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-2xl p-6">
            <h2 className="text-lg font-extrabold text-center mb-5">بوابة الشركاء والاعتمادات والمواءمة الرسمية</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ACCREDITATIONS.map((acc) => (
                <div key={acc.title} className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex items-start gap-3">
                  <CheckBadgeIcon className="w-6 h-6 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
                  <div>
                    <span className="text-[10px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{acc.badge}</span>
                    <div className="text-xs font-bold mt-0.5">{acc.title}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Plans */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-xl font-extrabold text-center mb-2">باقات الاشتراك للمدارس والمجمعات التعليمية</h2>
          <p className="text-xs text-[#5A6577] text-center mb-8">أسعار شفافة متوافقة مع الفوترة الإلكترونية ZATCA (تُضاف ضريبة القيمة المضافة 15%)</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {displayPlans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl bg-white dark:bg-[#1C2024] border p-6 flex flex-col justify-between gap-5 ${
                  plan.is_featured ? 'border-[#1B5E4B] ring-2 ring-[#1B5E4B]/20 shadow-md' : 'border-[#E2E6EC] dark:border-[#2B3036]'
                }`}
              >
                <div className="space-y-3">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                    {plan.billing_cycle_label}
                  </span>
                  <h3 className="text-base font-extrabold">{plan.name}</h3>
                  <div className="text-3xl font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] tabular-nums">
                    {Number(plan.price).toLocaleString('en-US')} <span className="text-xs font-medium text-[#5A6577]">ريال</span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#4A5568] dark:text-[#CBD5E1] pt-2">
                    {(plan.features || []).map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckBadgeIcon className="w-4 h-4 text-[#1B5E4B] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/login"
                  className={`w-full text-center py-2.5 rounded-xl text-xs font-bold transition ${
                    plan.is_featured
                      ? 'bg-[#1B5E4B] hover:bg-[#154A3B] text-white'
                      : 'bg-[#EEF5F2] hover:bg-[#DCECE5] text-[#1B5E4B]'
                  }`}
                >
                  ابدأ الاشتراك أو التجربة المجانية
                </Link>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-[#E2E6EC] dark:border-[#2B3036] py-6 text-center text-xs text-[#5A6577]">
          منظومة الإدارة المدرسية الذكية — جميع الحقوق محفوظة © {new Date().getFullYear()}
        </footer>
      </div>
    </>
  );
}
