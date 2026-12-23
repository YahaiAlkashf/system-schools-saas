import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import VicePrincipalsHeader from '../../../Components/PrincipalDashboard/SchoolStaff/VicePrincipals/VicePrincipalsHeader';
import VicePrincipalsSearchBar from '../../../Components/PrincipalDashboard/SchoolStaff/VicePrincipals/VicePrincipalsSearchBar';
import VicePrincipalsTable from '../../../Components/PrincipalDashboard/SchoolStaff/VicePrincipals/VicePrincipalsTable';
import VicePrincipalModal from '../../../Components/PrincipalDashboard/SchoolStaff/VicePrincipals/VicePrincipalModal';

export default function VicePrincipals() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [notification, setNotification] = useState(null);

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchItems = useCallback(async (searchQuery = search) => {
    try {
      setLoading(true);
      const res = await axios.get('/principal/staff/vice-principals', {
        params: { search: searchQuery },
      });
      setItems(res.data.items || []);
      setTotal(res.data.total ?? 0);
    } catch (err) {
      console.error('Error fetching vice principals:', err);
      showNotification('تعذر جلب بيانات الوكلاء.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchItems(search), 300);
    return () => clearTimeout(timer);
  }, [search, fetchItems]);

  const handleDelete = async (item) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف حساب الوكيل "${item.name}"؟`))) return;
    try {
      const res = await axios.delete(`/principal/staff/vice-principals/${item.id}`);
      showNotification(res.data.message || 'تم الحذف بنجاح.');
      fetchItems(search);
    } catch (err) {
      showNotification(err.response?.data?.message || 'فشل حذف الحساب.', 'error');
    }
  };

  return (
    <PrincipalLayout>
      {notification && (
        <div className={`p-3.5 text-xs font-semibold border flex items-center justify-between ${
          notification.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
            : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
        }`}>
          <span>{notification.msg}</span>
          <button type="button" onClick={() => setNotification(null)} className="cursor-pointer">✕</button>
        </div>
      )}

      <VicePrincipalsHeader
        onOpenAdd={() => {
          setEditingItem(null);
          setModalOpen(true);
        }}
      />
      <VicePrincipalsSearchBar value={search} onChange={setSearch} />
      {loading && items.length === 0 ? (
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-[#1E293B] p-12 text-center text-xs text-slate-400">
          جارٍ تحميل بيانات الوكلاء...
        </div>
      ) : (
        <VicePrincipalsTable
          items={items}
          totalCount={total}
          onEdit={(item) => {
            setEditingItem(item);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}
      <VicePrincipalModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingItem}
        onSuccess={(msg) => {
          showNotification(msg);
          fetchItems(search);
        }}
      />
    </PrincipalLayout>
  );
}
