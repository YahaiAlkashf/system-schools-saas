import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import SchoolsHeader from '../../Components/SuperAdminDashboard/Schools/SchoolsHeader';
import SchoolsSearchBar from '../../Components/SuperAdminDashboard/Schools/SchoolsSearchBar';
import SchoolsTable from '../../Components/SuperAdminDashboard/Schools/SchoolsTable';
import AddSchoolModal from '../../Components/SuperAdminDashboard/Schools/AddSchoolModal';
import EditSchoolModal from '../../Components/SuperAdminDashboard/Schools/EditSchoolModal';
import DeleteSchoolModal from '../../Components/SuperAdminDashboard/Schools/DeleteSchoolModal';
import SchoolDetailsModal from '../../Components/SuperAdminDashboard/Schools/SchoolDetailsModal';

export default function Schools({ initialSchools }) {
  const [schools, setSchools] = useState(initialSchools?.data || []);
  const [pagination, setPagination] = useState({
    current_page: initialSchools?.current_page || 1,
    last_page: initialSchools?.last_page || 1,
    per_page: initialSchools?.per_page || 6,
    total: initialSchools?.total || 0,
    from: initialSchools?.from || 0,
    to: initialSchools?.to || 0,
  });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [notification, setNotification] = useState(null);

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState(null);
  const [deletingSchool, setDeletingSchool] = useState(null);
  const [detailsSchool, setDetailsSchool] = useState(null);

  const fetchSchools = useCallback(async (page = 1, searchQuery = search) => {
    try {
      setLoading(true);
      const res = await axios.get('/super-admin/schools', {
        params: {
          page,
          search: searchQuery,
          per_page: 6,
        },
      });

      setSchools(res.data.schools.data);
      setPagination({
        current_page: res.data.schools.current_page,
        last_page: res.data.schools.last_page,
        per_page: res.data.schools.per_page,
        total: res.data.schools.total,
        from: res.data.schools.from,
        to: res.data.schools.to,
      });
    } catch (err) {
      console.error('Error fetching schools:', err);
      showNotification('تعذر جلب بيانات المدارس.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSchools(1, search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, fetchSchools]);

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleToggleStatus = async (school) => {
    try {
      const res = await axios.patch(`/super-admin/schools/${school.id}/toggle-status`);
      showNotification(res.data.message || 'تم تحديث حالة المدرسة.');
      fetchSchools(pagination.current_page);
    } catch (err) {
      console.error('Error toggling status:', err);
      showNotification('فشل تغيير حالة المدرسة.', 'error');
    }
  };

  return (
    <SuperAdminLayout>
      <div className="flex flex-col gap-6 max-w-7xl mx-auto">
        {/* Notification Toast */}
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
            <button onClick={() => setNotification(null)} className="text-xs opacity-70 hover:opacity-100">✕</button>
          </div>
        )}

        {/* 1. Page Header (Breadcrumb, Title, Excel Export, Add Button) */}
        <SchoolsHeader onOpenAddModal={() => setIsAddOpen(true)} />

        {/* 2. Search Bar */}
        <SchoolsSearchBar value={search} onChange={setSearch} />

        {/* 3. Schools Ledger Table */}
        <SchoolsTable
          schools={schools}
          pagination={pagination}
          loading={loading}
          onPageChange={(page) => fetchSchools(page)}
          onViewDetails={(school) => setDetailsSchool(school)}
          onEdit={(school) => setEditingSchool(school)}
          onDelete={(school) => setDeletingSchool(school)}
          onToggleStatus={handleToggleStatus}
        />

        {/* Modals */}
        <AddSchoolModal
          isOpen={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          onSuccess={(msg) => {
            showNotification(msg);
            fetchSchools(1);
          }}
        />

        <EditSchoolModal
          school={editingSchool}
          isOpen={Boolean(editingSchool)}
          onClose={() => setEditingSchool(null)}
          onSuccess={(msg) => {
            showNotification(msg);
            fetchSchools(pagination.current_page);
          }}
        />

        <DeleteSchoolModal
          school={deletingSchool}
          isOpen={Boolean(deletingSchool)}
          onClose={() => setDeletingSchool(null)}
          onSuccess={(msg) => {
            showNotification(msg);
            fetchSchools(pagination.current_page);
          }}
        />

        <SchoolDetailsModal
          school={detailsSchool}
          isOpen={Boolean(detailsSchool)}
          onClose={() => setDetailsSchool(null)}
        />
      </div>
    </SuperAdminLayout>
  );
}
