import { Head, Link } from '@inertiajs/react';
import {
  AcademicCapIcon,
  ArrowLeftIcon,
  BuildingLibraryIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  ClipboardDocumentCheckIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { useTranslation } from '../hooks/useTranslation';
import LanguageSwitcher from '../Components/Common/LanguageSwitcher';

const ROLE_PORTALS = [
  {
    title: 'بوابة مدير المدرسة',
    desc: 'قيادة استراتيجية، إدارة الحقائب الـ 12، الاعتمادات بالختم والتوقيع، التميز المؤسسي ETEC، ملفات المنسوبين، والجدول الذكي.',
    icon: BuildingLibraryIcon,
  },
  {
    title: 'بوابة وكيل المدرسة',
    desc: 'متابعة الجدول اليومي، استفسار الغياب عبر الواتساب، توزيع حصص الانتظار والمناوبة بعدالة، والسلوك والمواظبة.',
    icon: ClipboardDocumentCheckIcon,
  },
  {
    title: 'بوابة الموجّه الطلابي',
    desc: 'سجل الحالات السرية، الجلسات الإرشادية، نظام نَبِّهْ للإنذار المبكر، وبطاقات التقدم الأسري «ارتقاء».',
    icon: AcademicCapIcon,
  },
  {
    title: 'بوابة المساعد الإداري',
    desc: 'البلاغات والتذاكر، جرد الأصول والعُهد بـ QR، السجلات اليومية، والخطة التشغيلية وملف الشواهد.',
    icon: UserGroupIcon,
  },
];

const HIGHLIGHTS = [
  { label: '12 حقيبة تنظيمية', sub: 'صلاحيات مرنة لكل دور' },
  { label: 'معايير ETEC & 2030', sub: 'مصفوفة شواهد + 23 مؤشراً' },
  { label: 'واتساب المدرسة (QR)', sub: 'إشعارات وروابط توقيع فورية' },
  { label: 'فوترة ZATCA + Stripe', sub: 'اشتراك وتوقيع ودفع فوري' },
];

const TOOLKIT_PILLS = [
  'القيادة المدرسية',
  'الشؤون التعليمية',
  'شؤون الطلاب',
  'الشؤون المدرسية والمالية',
  'التوجيه الطلابي (نَبِّهْ)',
  'النشاط والإعلام المدرسي',
  'المعلم الذكي والموارد البشرية',
  'المختبرات والمكتبة الرقمية',
  'التربية الخاصة والموهوبون',
  'الهيئة الإدارية والخدمات',
  'الطفولة المبكرة والمهني',
  'الطالب الذكي والأسرة',
];

export default function Welcome({ auth, plans = [] }) {
  const { dir } = useTranslation();

  return (
    <>
      <Head title="منصة مِدراك — منظومة الإدارة المدرسية الذكية" />
      <div
        dir={dir}
        className="min-h-screen bg-[#F7F9FB] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4] selection:bg-[#1B5E4B] selection:text-white"
      >
        {/* Sticky Navbar */}
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#1C2024]/90 backdrop-blur-md border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B5E4B] to-[#0F3D30] text-white flex items-center justify-center font-black text-base shadow-sm">
                م
              </div>
              <div>
                <div className="text-sm font-black text-[#1B5E4B] dark:text-[#7AC7AE]">منصة مِدراك التعليمية</div>
                <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">حوكمة • تشغيل ذكي • تميز مؤسسي</div>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1]">
              <a href="#portals" className="hover:text-[#1B5E4B] transition-colors">البوابات</a>
              <a href="#toolkits" className="hover:text-[#1B5E4B] transition-colors">الحقائب الـ 12</a>
              <a href="#pricing" className="hover:text-[#1B5E4B] transition-colors">الباقات والأسعار</a>
            </nav>

            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              {auth?.user ? (
                <>
                  <Link
                    href="/subscribe"
                    className="hidden sm:inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#1B5E4B] text-[#1B5E4B] dark:border-[#7AC7AE] dark:text-[#7AC7AE] text-xs font-bold hover:bg-[#EEF5F2]"
                  >
                    اشترك لمدرسة
                  </Link>
                  <Link
                    href="/dashboard"
                    className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold hover:bg-[#154A3B] shadow-xs"
                  >
                    لوحة التحكم
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-3.5 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs font-bold hover:bg-[#F3F5F7]"
                  >
                    تسجيل الدخول
                  </Link>
                  <Link
                    href="/register"
                    className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold hover:bg-[#154A3B] shadow-xs"
                  >
                    إنشاء حساب
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#E2E6EC] dark:border-[#2B3036] bg-gradient-to-b from-white via-[#F4FAF7] to-[#F7F9FB] dark:from-[#181C20] dark:via-[#15201C] dark:to-[#14171A]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2D6A56] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-extrabold">
              <SparklesIcon className="w-4 h-4" />
              <span>متوافقة مع معايير وزارة التعليم وهيئة تقويم التعليم (ETEC)</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black leading-tight max-w-4xl mx-auto tracking-tight">
              منصة سحابية متكاملة لقيادة{' '}
              <span className="text-[#1B5E4B] dark:text-[#7AC7AE]">المدرسة الذكية</span>{' '}
              باحترافية وشفافية
            </h1>

            <p className="text-sm sm:text-base text-[#5A6577] dark:text-[#9AA3AF] max-w-2xl mx-auto leading-relaxed">
              من الجدول المدرسي والمتابعة اليومية واستفسار الغياب عبر الواتساب، إلى 88 نموذجاً رسمياً بالختم والتوقيع الإلكتروني، التميز المؤسسي، والميزانية — كلها في نظام واحد آمن لمدارس التعليم الحكومي والأهلي والعالمي.
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-sm font-extrabold shadow-md shadow-[#1B5E4B]/20 transition-all"
              >
                <CreditCardIcon className="w-5 h-5" />
                <span>اختر باقتك واشترك فوراً</span>
              </a>
              <Link
                href={auth?.user ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] hover:bg-[#F3F5F7] text-sm font-extrabold transition-colors"
              >
                <span>{auth?.user ? 'الانتقال إلى لوحة التحكم' : 'تسجيل الدخول الموحد'}</span>
                <ArrowLeftIcon className="w-4 h-4" />
              </Link>
            </div>

            {/* 4 Key Highlights */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-8 max-w-5xl mx-auto">
              {HIGHLIGHTS.map((h) => (
                <div
                  key={h.label}
                  className="rounded-xl bg-white/90 dark:bg-[#1C2024]/90 border border-[#E2E6EC] dark:border-[#2B3036] p-4 text-center shadow-xs"
                >
                  <div className="text-sm font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">{h.label}</div>
                  <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1">{h.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Role Portals */}
        <section id="portals" className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl font-black">بوابات متخصصة لكل دور داخل المدرسة</h2>
            <p className="text-xs sm:text-sm text-[#5A6577] dark:text-[#9AA3AF] mt-2">
              يدير مدير المدرسة صلاحيات الحقائب لكل موظف بضغطة زر مع عزل كامل لبيانات كل مدرسة.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ROLE_PORTALS.map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] hover:border-[#1B5E4B]/50 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs transition-all"
                >
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-extrabold">{role.title}</h3>
                    <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] leading-relaxed">{role.desc}</p>
                  </div>
                  <Link
                    href={auth?.user ? '/dashboard' : '/login'}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline"
                  >
                    <span>دخول البوابة</span>
                    <ArrowLeftIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* 12 Toolkits Overview */}
        <section id="toolkits" className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="rounded-2xl bg-[#1B5E4B] text-white p-7 sm:p-10 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-xl space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                  <ShieldCheckIcon className="w-4 h-4" />
                  <span>بنية الحقائب التنظيمية الذكية</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black">12 حقيبة تنظيمية تغطي كامل العمل المدرسي</h2>
                <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                  كل باقة تفتح لك الحقائب المناسبة لمدرستك، ويمكن لمدير المدرسة تفويض كل حقيبة للوكلاء والموجهين والإداريين والمعلمين والطلاب بمرونة كاملة.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 max-w-2xl">
                {TOOLKIT_PILLS.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-bold"
                  >
                    <CheckBadgeIcon className="w-4 h-4 text-emerald-200 shrink-0" />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Pricing & Self-Service Subscription */}
        <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black">باقات الاشتراك المرنة للمدارس</h2>
            <p className="text-xs sm:text-sm text-[#5A6577] dark:text-[#9AA3AF]">
              اختر الباقة المناسبة، أنشئ حسابك، أدخل بيانات مدرستك، وقّع العقد إلكترونياً، وادفع بأمان عبر Stripe للتفعيل الفوري.
            </p>
          </div>

          {plans.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] p-10 text-center text-sm text-[#5A6577]">
              لم يتم تفعيل باقات عامة بعد. يرجى التواصل مع إدارة المنصة أو تسجيل الدخول.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border p-6 flex flex-col justify-between transition-all ${
                    plan.is_featured
                      ? 'bg-white dark:bg-[#1C2024] border-[#1B5E4B] ring-2 ring-[#1B5E4B]/20 shadow-lg'
                      : 'bg-white dark:bg-[#1C2024] border-[#E2E6EC] dark:border-[#2B3036] shadow-xs hover:shadow-md'
                  }`}
                >
                  {plan.is_featured && (
                    <span className="absolute -top-3 start-6 px-3 py-1 rounded-full bg-[#1B5E4B] text-white text-[11px] font-extrabold shadow-xs">
                      الأكثر اختياراً
                    </span>
                  )}

                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                        {plan.billing_cycle_label}
                      </div>
                      <h3 className="text-lg font-black mt-1">{plan.name}</h3>
                    </div>

                    <div className="pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-[#1A202C] dark:text-[#ECEFF4]">
                          {Number(plan.gross_amount ?? plan.price ?? 0).toLocaleString()}
                        </span>
                        <span className="text-xs font-bold text-[#5A6577]">ر.س</span>
                        {plan.discount_percent > 0 && (
                          <span className="text-xs line-through text-[#9AA3AF] ms-1">
                            {Number(plan.price_before_discount).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1">
                        {plan.vat_enabled
                          ? `شامل ضريبة القيمة المضافة (${plan.vat_rate}%)`
                          : 'بدون ضريبة قيمة مضافة'}
                      </div>
                    </div>

                    <ul className="space-y-2.5 text-xs text-[#4A5568] dark:text-[#CBD5E1]">
                      <li className="flex items-center gap-2">
                        <CheckCircleIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
                        <span>
                          <strong>{plan.toolkits_count || 12}</strong> حقيبة تنظيمية مفعّلة
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircleIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
                        <span>
                          الطلاب: <strong>{plan.max_students ? `حتى ${plan.max_students} طالب` : 'غير محدود'}</strong>
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircleIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0" />
                        <span>
                          طلبات الذكاء الاصطناعي:{' '}
                          <strong>{plan.ai_monthly_limit ? `${plan.ai_monthly_limit} / شهر` : 'غير محدود'}</strong>
                        </span>
                      </li>
                      {(plan.features || []).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircleIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                    <Link
                      href={`/subscribe?plan=${plan.id}`}
                      className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-extrabold transition-colors ${
                        plan.is_featured
                          ? 'bg-[#1B5E4B] hover:bg-[#154A3B] text-white'
                          : 'bg-[#EEF5F2] hover:bg-[#1B5E4B] text-[#1B5E4B] hover:text-white dark:bg-[#1F332C] dark:text-[#7AC7AE]'
                      }`}
                    >
                      <CreditCardIcon className="w-4 h-4" />
                      <span>اشترك في هذه الباقة</span>
                    </Link>
                    {!auth?.user && (
                      <p className="text-[10.5px] text-center text-[#7A869A] mt-2">
                        يتطلب تسجيل الدخول أو إنشاء حساب لإتمام الاشتراك والدفع
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="border-t border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            <div className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
              منصة مِدراك التعليمية الذكية © {new Date().getFullYear()}
            </div>
            <div className="flex items-center gap-4">
              <span>دفع آمن عبر Stripe</span>
              <span>•</span>
              <span>فوترة إلكترونية ZATCA</span>
              <span>•</span>
              <span>دعم التعليم الحكومي والأهلي والعالمي</span>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
