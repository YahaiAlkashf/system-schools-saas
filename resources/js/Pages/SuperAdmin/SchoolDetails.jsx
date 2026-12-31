import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import SuperAdminLayout from '../../Layouts/SuperAdminLayout';
import SchoolDetailsHeader from '../../Components/SuperAdminDashboard/SchoolDetails/SchoolDetailsHeader';
import RoleTabs from '../../Components/SuperAdminDashboard/SchoolDetails/RoleTabs';
import AccountSearchBar from '../../Components/SuperAdminDashboard/SchoolDetails/AccountSearchBar';
import AccountsTable from '../../Components/SuperAdminDashboard/SchoolDetails/AccountsTable';
import AddAccountModal from '../../Components/SuperAdminDashboard/SchoolDetails/AddAccountModal';
import EditAccountModal from '../../Components/SuperAdminDashboard/SchoolDetails/EditAccountModal';
import DeleteAccountModal from '../../Components/SuperAdminDashboard/SchoolDetails/DeleteAccountModal';
import StudentsTable from '../../Components/SuperAdminDashboard/SchoolDetails/StudentsTable';
import AddStudentModal from '../../Components/SuperAdminDashboard/SchoolDetails/AddStudentModal';
import EditStudentModal from '../../Components/SuperAdminDashboard/SchoolDetails/EditStudentModal';
import DeleteStudentModal from '../../Components/SuperAdminDashboard/SchoolDetails/DeleteStudentModal';

export default function SchoolDetails({ school, initialRoleCounts = {} }) {
  const [activeRole, setActiveRole] = useState('teacher');
  const [roleCounts, setRoleCounts] = useState(initialRoleCounts);
  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0,
  });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Staff Modals state
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);

  // Student Modals state
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  const isStudentTab = activeRole === 'student';

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchData = useCallback(async (page = 1, role = activeRole, searchQuery = search) => {
    try {
      setLoading(true);

      if (role === 'student') {
        const res = await axios.get(`/super-admin/schools/${school.id}/students`, {
          params: { page, search: searchQuery, per_page: 10 },
        });

        setStudents(res.data.students.data);
        setPagination({
          current_page: res.data.students.current_page,
          last_page: res.data.students.last_page,
          per_page: res.data.students.per_page,
          total: res.data.students.total,
          from: res.data.students.from,
          to: res.data.students.to,
        });

        if (typeof res.data.studentsCount === 'number') {
          setRoleCounts((prev) => ({ ...prev, student: res.data.studentsCount }));
        }
      } else {
        const res = await axios.get(`/super-admin/schools/${school.id}/users`, {
          params: { page, role, search: searchQuery, per_page: 10 },
        });

        setUsers(res.data.users.data);
        setPagination({
          current_page: res.data.users.current_page,
          last_page: res.data.users.last_page,
          per_page: res.data.users.per_page,
          total: res.data.users.total,
          from: res.data.users.from,
          to: res.data.users.to,
        });

        if (res.data.roleCounts) {
          setRoleCounts(res.data.roleCounts);
        }
      }
    } catch (err) {
      console.error('Error fetching school data:', err);
      showNotification('تعذر تحميل البيانات من الخادم.', 'error');
    } finally {
      setLoading(false);
    }
  }, [school.id, activeRole, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData(1, activeRole, search);
    }, 300);

    return () => clearTimeout(timer);
  }, [activeRole, search, fetchData]);

  const handleRoleChange = (newRole) => {
    setActiveRole(newRole);
    setPagination((prev) => ({ ...prev, current_page: 1 }));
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

        {/* 1. Header & Actions */}
        <SchoolDetailsHeader
          school={school}
          activeRole={activeRole}
          onOpenAddModal={() => (isStudentTab ? setIsAddStudentOpen(true) : setIsAddAccountOpen(true))}
        />

        {/* 2. Category Navigation Tabs */}
        <RoleTabs
          activeRole={activeRole}
          onChange={handleRoleChange}
          roleCounts={roleCounts}
        />

        {/* 3. Search Bar */}
        <AccountSearchBar
          value={search}
          onChange={setSearch}
          placeholder={
            isStudentTab
              ? 'البحث باسم الطالب، الفصل، العام الدراسي، أو جوال ولي الأمر...'
              : 'البحث بالاسم، البريد الإلكتروني، أو رقم الهاتف...'
          }
        />

        {/* 4. Ledger Table (Students or Staff Accounts) */}
        {isStudentTab ? (
          <StudentsTable
            students={students}
            pagination={pagination}
            loading={loading}
            onPageChange={(page) => fetchData(page, activeRole, search)}
            onEdit={(student) => setEditingStudent(student)}
            onDelete={(student) => setDeletingStudent(student)}
          />
        ) : (
          <AccountsTable
            users={users}
            pagination={pagination}
            activeRole={activeRole}
            loading={loading}
            onPageChange={(page) => fetchData(page, activeRole, search)}
            onEdit={(user) => setEditingUser(user)}
            onDelete={(user) => setDeletingUser(user)}
          />
        )}

        {/* Staff Account Modals */}
        <AddAccountModal
          isOpen={isAddAccountOpen}
          onClose={() => setIsAddAccountOpen(false)}
          schoolId={school.id}
          defaultRole={isStudentTab ? 'teacher' : activeRole}
          onSuccess={(msg, createdRole) => {
            showNotification(msg);
            if (createdRole && createdRole !== activeRole) {
              setActiveRole(createdRole);
            } else {
              fetchData(1, activeRole, search);
            }
          }}
        />

        <EditAccountModal
          user={editingUser}
          isOpen={Boolean(editingUser)}
          onClose={() => setEditingUser(null)}
          onSuccess={(msg, updatedRole) => {
            showNotification(msg);
            if (updatedRole && updatedRole !== activeRole) {
              setActiveRole(updatedRole);
            } else {
              fetchData(pagination.current_page, activeRole, search);
            }
          }}
        />

        <DeleteAccountModal
          user={deletingUser}
          isOpen={Boolean(deletingUser)}
          onClose={() => setDeletingUser(null)}
          onSuccess={(msg) => {
            showNotification(msg);
            fetchData(pagination.current_page, activeRole, search);
          }}
        />

        {/* Student Modals (Data Only - No User Account) */}
        <AddStudentModal
          isOpen={isAddStudentOpen}
          onClose={() => setIsAddStudentOpen(false)}
          schoolId={school.id}
          onSuccess={(msg) => {
            showNotification(msg);
            fetchData(1, 'student', search);
          }}
        />

        <EditStudentModal
          student={editingStudent}
          isOpen={Boolean(editingStudent)}
          onClose={() => setEditingStudent(null)}
          onSuccess={(msg) => {
            showNotification(msg);
            fetchData(pagination.current_page, 'student', search);
          }}
        />

        <DeleteStudentModal
          student={deletingStudent}
          isOpen={Boolean(deletingStudent)}
          onClose={() => setDeletingStudent(null)}
          onSuccess={(msg) => {
            showNotification(msg);
            fetchData(pagination.current_page, 'student', search);
          }}
        />
      </div>
    </SuperAdminLayout>
  );
}
