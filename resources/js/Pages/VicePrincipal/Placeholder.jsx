import { Head, Link } from '@inertiajs/react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import VicePrincipalLayout from '@/Layouts/VicePrincipalLayout';

export default function Placeholder({ title, description, icon }) {
  return (
    <VicePrincipalLayout>
      <Head title={title} />

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]">{icon || 'description'}</span>
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">{title}</h1>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1 leading-6">{description}</p>
          </div>
        </div>

        <div className="p-4 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-dashed border-[#CBD5E1] dark:border-[#3A414A]">
          <p className="text-xs text-[#4A5568] dark:text-[#CBD5E1] leading-6">
            الصفحة جاهزة ومسارها يعمل، ويُبنى محتواها في مرحلة لاحقة من خطة لوحة الوكيل. تعرض الآن وصف العمل الذي
            ستقوم به على بيانات مدرستك.
          </p>
        </div>

        <div>
          <Link
            href="/vice-principal/dashboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold hover:bg-[#DCECE5] transition-colors"
          >
            <ArrowRightIcon className="w-4 h-4" />
            <span>العودة إلى الرئيسية</span>
          </Link>
        </div>
      </div>
    </VicePrincipalLayout>
  );
}
