import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import CircularsTable from '../../../Components/PrincipalDashboard/PlanningGovernance/CircularsRegulations/CircularsTable';
import CircularFormModal from '../../../Components/PrincipalDashboard/PlanningGovernance/CircularsRegulations/CircularFormModal';
import CircularPreviewModal from '../../../Components/PrincipalDashboard/PlanningGovernance/CircularsRegulations/CircularPreviewModal';

const BASE_URL = '/principal/planning-governance/circulars-regulations';

export default function CircularsRegulations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('الكل');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(BASE_URL, {
        params: {
          search: search || undefined,
          category: activeCategory === 'الكل' ? undefined : activeCategory,
        },
        headers: { Accept: 'application/json' },
      });
      setItems(res.data.items || []);
    } catch {
      showToast('تعذر تحميل سجل التعاميم واللوائح.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, activeCategory, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  const handleDelete = async (item) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف «${item.title}»؟`))) {
      return;
    }

    setDeletingId(item.id);
    try {
      const res = await axios.delete(`${BASE_URL}/${item.id}`);
      showToast(res.data.message || 'تم حذف التعميم بنجاح.');
      fetchItems();
    } catch {
      showToast('تعذر حذف التعميم.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <PrincipalLayout>
      {toast && (
        <div
          className={`fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-sm text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] dark:border-[#7F1D1D] text-[#B91C1C] dark:text-[#FCA5A5]'
              : 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#BFE0D2] dark:border-[#2D8A6E] text-[#1B5E4B] dark:text-[#7AC7AE]'
          }`}
        >
          <span className="material-symbols-outlined text-[17px]">
            {toast.type === 'error' ? 'error' : 'check_circle'}
          </span>
          <span>{toast.message}</span>
        </div>
      )}

      <CircularsTable
        items={items}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onCreateNew={() => {
          setEditingItem(null);
          setFormOpen(true);
        }}
        onPreview={(item) => setPreviewItem(item)}
        onEdit={(item) => {
          setEditingItem(item);
          setFormOpen(true);
        }}
        onDelete={handleDelete}
        deletingId={deletingId}
      />

      <CircularFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editingItem}
        onSuccess={(msg) => {
          showToast(msg);
          fetchItems();
        }}
      />

      <CircularPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </PrincipalLayout>
  );
}
