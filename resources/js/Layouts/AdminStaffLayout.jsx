import Sidebar from '../Components/AdminStaffDashboard/Common/Sidebar';
import Header from '../Components/AdminStaffDashboard/Common/Header';
import { useTranslation } from '../hooks/useTranslation';

export default function AdminStaffLayout({ children }) {
  const { dir } = useTranslation();

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#F5F7FA] dark:bg-[#14171A] text-[#1A202C] dark:text-[#ECEFF4] flex transition-colors duration-200"
    >
      <div className="no-print">
        <Sidebar />
      </div>

      <div className="flex-1 ms-64 flex flex-col min-h-screen min-w-0">
        <div className="no-print">
          <Header />
        </div>
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
