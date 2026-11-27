import PrincipalLayout from '../../Layouts/PrincipalLayout';

export default function Dashboard() {
  return (
    <PrincipalLayout>
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-12 text-center">
        <span className="material-symbols-outlined text-[36px] text-[#1B5E4B] dark:text-[#7AC7AE] mb-2 block">
          dashboard
        </span>
        <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">الرئيسية</h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
          سيتم إضافة إحصائيات وملخص المدرسة هنا لاحقاً
        </p>
      </div>
    </PrincipalLayout>
  );
}
