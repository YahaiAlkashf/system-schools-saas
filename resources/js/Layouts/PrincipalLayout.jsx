import Sidebar from '../Components/PrincipalDashboard/Common/Sidebar';
import Header from '../Components/PrincipalDashboard/Common/Header';
import FirstLoginDisclaimerModal from '../Components/PrincipalDashboard/Compliance/FirstLoginDisclaimerModal';
import { useTranslation } from '../hooks/useTranslation';

export default function PrincipalLayout({ children }) {
  const { dir } = useTranslation();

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
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
