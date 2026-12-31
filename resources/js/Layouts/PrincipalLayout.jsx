import { usePage } from '@inertiajs/react';
import Sidebar from '../Components/PrincipalDashboard/Common/Sidebar';
import Header from '../Components/PrincipalDashboard/Common/Header';
import FirstLoginDisclaimerModal from '../Components/PrincipalDashboard/Compliance/FirstLoginDisclaimerModal';
import { useTranslation } from '../hooks/useTranslation';

export default function PrincipalLayout({ children }) {
  const { dir } = useTranslation();
  const { flash } = usePage().props;

  return (
    <div
      dir={dir}
      className="bg-[#F7F8FA] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4] antialiased min-h-screen flex flex-row transition-colors duration-200"
    >
      <FirstLoginDisclaimerModal />
      <Sidebar />
      <div className="ps-64 flex-1 flex flex-col min-h-screen min-w-0">
        <Header />
        <main className="flex-1 p-6 sm:p-8">
          <div className="space-y-5 max-w-6xl mx-auto w-full">
            {flash?.error && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs font-bold text-rose-800 dark:text-rose-200">
                {flash.error}
              </div>
            )}
            {flash?.success && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                {flash.success}
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
