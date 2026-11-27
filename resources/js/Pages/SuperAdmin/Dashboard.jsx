import { useState, useEffect } from 'react';
import axios from 'axios';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import StatCards from '../../Components/SuperAdminDashboard/Dashboard/StatCards';
import QuickActions from '../../Components/SuperAdminDashboard/Dashboard/QuickActions';
import RecentSchoolsTable from '../../Components/SuperAdminDashboard/Dashboard/RecentSchoolsTable';

export default function Dashboard() {
  const [data, setData] = useState({
    stats: null,
    recent_schools: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/super-admin/dashboard/data');
      setData(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('تعذر الاتصال بالخادم لجلب بيانات لوحة التحكم.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <SuperAdminLayout>
      {notification && (
        <div className={`p-4 rounded-xl text-sm font-medium flex items-center justify-between transition-all ${
          notification.type === 'success'
            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
            : 'bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400'
        }`}>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">
              {notification.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span>{notification.msg}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-xs opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 rounded-xl text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">warning</span>
            <span>{error}</span>
          </div>
          <button
            onClick={fetchDashboardData}
            className="text-xs bg-amber-600/20 hover:bg-amber-600/30 px-3 py-1 rounded-lg transition-colors font-semibold"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      <StatCards stats={data.stats} loading={loading} />

      <QuickActions
        onSchoolCreated={() => {
          showNotification('تمت إضافة المدرسة وتحديث لوحة القيادة بنجاح.');
          fetchDashboardData();
        }}
      />

      <RecentSchoolsTable
        schools={data.recent_schools}
        loading={loading}
        totalSchools={data.stats?.total_schools || 0}
        onRefresh={() => {
          fetchDashboardData();
          showNotification('تم تحديث البيانات.');
        }}
      />
    </SuperAdminLayout>
  );
}
