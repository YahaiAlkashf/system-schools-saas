import Sidebar from '../Components/SuperAdminDashboard/Common/Sidebar';
import Header from '../Components/SuperAdminDashboard/Common/Header';

export default function SuperAdminLayout({ children }) {
  return (
    <div dir="rtl" className="bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 min-h-screen antialiased flex flex-row transition-colors">
      <Sidebar />
      <div className="pr-64 flex-1 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 p-8 space-y-6">{children}</main>
      </div>
    </div>
  );
}