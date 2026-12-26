import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  BookmarkIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  MegaphoneIcon,
  PencilSquareIcon,
  PlusIcon,
  PrinterIcon,
  SparklesIcon,
  TrashIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import RadioBroadcastModal from './RadioBroadcastModal';
import RadioLibraryTab from './RadioLibraryTab';
import RadioPrintModal from './RadioPrintModal';

const STATUS_BADGE = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  scheduled: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800',
  presented: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  archived: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
};

const EMPTY_SEGMENTS = [
  { title: 'المقدمة', content: '', student_name: '', duration_min: 2 },
  { title: 'القرآن الكريم', content: '', student_name: '', duration_min: 2 },
  { title: 'الحديث الشريف', content: '', student_name: '', duration_min: 1 },
  { title: 'كلمة الصباح', content: '', student_name: '', duration_min: 3 },
  { title: 'الخاتمة', content: '', student_name: '', duration_min: 1 },
];

export default function SchoolRadioWorkspace({
  schoolName = '',
  categories = [],
  statuses = [],
  templates = [],
}) {
  const [activeTab, setActiveTab] = useState('schedule');
  const [broadcasts, setBroadcasts] = useState([]);
  const [libraryTemplates, setLibraryTemplates] = useState(templates);
  const [savingToLibraryId, setSavingToLibraryId] = useState(null);
  const [stats, setStats] = useState({
    total_broadcasts: 0,
    scheduled: 0,
    presented: 0,
    total_segments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('broadcast'); // 'broadcast' | 'edit' | 'template'
  const [editingBroadcastId, setEditingBroadcastId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    theme_category: categories[0]?.value || 'islamic_values',
    broadcast_date: new Date().toISOString().slice(0, 10),
    supervisor_name: '',
    classroom_name: '',
    status: 'scheduled',
    segments: EMPTY_SEGMENTS,
    notes: '',
  });

  // Printable Script Card Modal
  const [printItem, setPrintItem] = useState(null);

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchBroadcasts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/radio/records', {
        params: {
          theme_category: catFilter || undefined,
          status: statusFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setBroadcasts(data.broadcasts || []);
      setStats(data.stats || {});
      if (Array.isArray(data.templates)) {
        setLibraryTemplates(data.templates);
      }
    } catch {
      showToast('تعذّر تحميل سجل الإذاعات المدرسية.', 'error');
    } finally {
      setLoading(false);
    }
  }, [catFilter, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(fetchBroadcasts, 200);
    return () => clearTimeout(timer);
  }, [fetchBroadcasts]);

  const resetForm = () => ({
    title: '',
    description: '',
    theme_category: categories[0]?.value || 'islamic_values',
    broadcast_date: new Date().toISOString().slice(0, 10),
    supervisor_name: '',
    classroom_name: '',
    status: 'scheduled',
    segments: EMPTY_SEGMENTS.map((s) => ({ ...s })),
    notes: '',
  });

  const openNewBroadcastModal = () => {
    setForm(resetForm());
    setEditingBroadcastId(null);
    setModalMode('broadcast');
    setShowModal(true);
  };

  const openEditBroadcastModal = (broadcast) => {
    setForm({
      title: broadcast.title || '',
      description: broadcast.description || '',
      theme_category: broadcast.theme_category || categories[0]?.value || 'islamic_values',
      broadcast_date: broadcast.broadcast_date || new Date().toISOString().slice(0, 10),
      supervisor_name: broadcast.supervisor_name || '',
      classroom_name: broadcast.classroom_name || '',
      status: broadcast.status || 'scheduled',
      segments: (broadcast.segments || []).map((s) => ({ ...s })),
      notes: broadcast.notes || '',
    });
    setEditingBroadcastId(broadcast.id);
    setModalMode('edit');
    setShowModal(true);
  };

  const openNewTemplateModal = () => {
    setForm(resetForm());
    setEditingBroadcastId(null);
    setModalMode('template');
    setShowModal(true);
  };

  const openFromTemplate = (tpl) => {
    setForm({
      title: tpl.title,
      description: tpl.description || '',
      theme_category: tpl.theme_category,
      broadcast_date: new Date().toISOString().slice(0, 10),
      supervisor_name: '',
      classroom_name: '',
      status: 'scheduled',
      segments: (tpl.segments || []).map((s) => ({ ...s })),
      notes: '',
    });
    setEditingBroadcastId(null);
    setModalMode('broadcast');
    setShowModal(true);
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modalMode === 'template') {
        const { data } = await axios.post('/principal/radio/templates', {
          title: form.title,
          theme_category: form.theme_category,
          segments: form.segments,
        });
        showToast(data.message || 'تمت إضافة الإذاعة إلى المكتبة الجاهزة.');
        setShowModal(false);
        setActiveTab('library');
        fetchBroadcasts();
      } else if (modalMode === 'edit' && editingBroadcastId) {
        const { data } = await axios.put(`/principal/radio/${editingBroadcastId}`, form);
        showToast(data.message || 'تم تحديث بيانات الإذاعة المدرسية بنجاح.');
        setShowModal(false);
        setEditingBroadcastId(null);
        fetchBroadcasts();
      } else {
        const { data } = await axios.post('/principal/radio', form);
        showToast(data.message || 'تم حفظ الإذاعة المدرسية بنجاح.');
        setShowModal(false);
        setActiveTab('schedule');
        fetchBroadcasts();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'يرجى التأكد من تعبئة عنوان الإذاعة ونص كل فقرة.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBroadcastToLibrary = async (broadcast) => {
    setSavingToLibraryId(broadcast.id);
    try {
      const { data } = await axios.post(`/principal/radio/${broadcast.id}/save-to-library`);
      showToast(data.message || 'تم حفظ الإذاعة في مكتبة الإذاعات الجاهزة.');
      fetchBroadcasts();
    } catch (err) {
      showToast(err.response?.data?.message || 'تعذّر إضافة الإذاعة إلى المكتبة.', 'error');
    } finally {
      setSavingToLibraryId(null);
    }
  };

  const handleDeleteTemplate = async (tpl) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف «${tpl.title}» من مكتبة الإذاعات الجاهزة؟`))) return;
    try {
      await axios.delete(`/principal/radio/templates/${tpl.template_id}`);
      showToast('تم حذف الإذاعة من مكتبة المدرسة.');
      fetchBroadcasts();
    } catch {
      showToast('تعذّر حذف الإذاعة من المكتبة.', 'error');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.put(`/principal/radio/${id}`, { status: newStatus });
      showToast('تم تحديث حالة الإذاعة المدرسية.');
      fetchBroadcasts();
    } catch {
      showToast('تعذّر تحديث حالة الإذاعة.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذه الإذاعة المدرسية؟'))) return;
    try {
      await axios.delete(`/principal/radio/${id}`);
      showToast('تم حذف الإذاعة بنجاح.');
      fetchBroadcasts();
    } catch {
      showToast('تعذّر حذف الإذاعة.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            الإذاعة المدرسية الذكية ومكتبة النصوص الجاهزة
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — إعداد وجدولة الإذاعات الصباحية، توزيع الفقرات على الطلاب، وطباعة بطاقة التقديم اليومية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openNewBroadcastModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-l from-[#1B5E4B] to-emerald-600 hover:opacity-95 text-white text-xs font-bold transition cursor-pointer"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>توليد إذاعة بالذكاء الاصطناعي</span>
          </button>

          <button
            type="button"
            onClick={openNewBroadcastModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>إعداد إذاعة جديدة</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${
            feedback.kind === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-900/30 dark:border-rose-800 dark:text-rose-200'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الإذاعات</span>
            <MegaphoneIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{stats.total_broadcasts || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إذاعات مجدولة</span>
            <CalendarDaysIcon className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{stats.scheduled || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">تم تقديمها</span>
            <CheckCircleIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{stats.presented || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الفقرات الموزّعة</span>
            <UserGroupIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-xl font-bold tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{stats.total_segments || 0}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden print:hidden">
        <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'schedule'
                ? 'bg-[#1B5E4B] text-white'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
            }`}
          >
            <CalendarDaysIcon className="w-4 h-4" />
            <span>جدول الإذاعات المدرسية ({broadcasts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'library'
                ? 'bg-[#1B5E4B] text-white'
                : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30]'
            }`}
          >
            <BookOpenIcon className="w-4 h-4" />
            <span>مكتبة الإذاعات الجاهزة ({libraryTemplates.length})</span>
          </button>
        </div>

        {/* Tab 1: Scheduled Broadcasts */}
        {activeTab === 'schedule' && (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث بالعنوان، الفصل، أو المشرف..."
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
              />
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
              >
                <option value="">جميع التصنيفات</option>
                {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
              >
                <option value="">جميع الحالات</option>
                {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-[#5A6577]">جاري التحميل...</div>
            ) : broadcasts.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#5A6577] space-y-2">
                <div>لا توجد إذاعات مجدولة بعد. يمكنك اعتماد نص جاهز من «مكتبة الإذاعات الجاهزة» بضغطة زر.</div>
                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold"
                >
                  <BookOpenIcon className="w-4 h-4" />
                  <span>تصفح المكتبة الجاهزة</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {broadcasts.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                            {b.theme_category_label}
                          </span>
                          <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-1">{b.title}</h3>
                          {b.description && (
                            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-1 line-clamp-2">
                              {b.description}
                            </p>
                          )}
                        </div>
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border cursor-pointer ${STATUS_BADGE[b.status] || ''}`}
                        >
                          {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                        <span>التاريخ: <strong className="tabular-nums text-[#1A202C] dark:text-[#ECEFF4]">{b.broadcast_date || '—'}</strong></span>
                        {b.classroom_name && <span>الفصل: <strong className="text-[#1A202C] dark:text-[#ECEFF4]">{b.classroom_name}</strong></span>}
                        {b.supervisor_name && <span>المشرف: <strong className="text-[#1A202C] dark:text-[#ECEFF4]">{b.supervisor_name}</strong></span>}
                        <span>الفقرات: <strong className="tabular-nums text-[#1B5E4B] dark:text-[#7AC7AE]">{b.segments?.length || 0}</strong></span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPrintItem(b)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold hover:opacity-85 cursor-pointer"
                        >
                          <PrinterIcon className="w-4 h-4" />
                          <span>معاينة وطباعة النص</span>
                        </button>

                        {b.in_library ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                            <CheckCircleIcon className="w-4 h-4" />
                            <span>مضافة في المكتبة</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={savingToLibraryId === b.id}
                            onClick={() => handleSaveBroadcastToLibrary(b)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-[#1A202C] dark:text-[#ECEFF4] hover:border-[#1B5E4B] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                          >
                            <BookmarkIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
                            <span>{savingToLibraryId === b.id ? 'جاري الحفظ...' : 'إضافة للمكتبة'}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditBroadcastModal(b)}
                          className="p-1.5 rounded-md text-[#1F3A5F] dark:text-[#93C5FD] hover:bg-[#EEF2F7] dark:hover:bg-[#252A30] cursor-pointer"
                          title="تعديل الإذاعة"
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b.id)}
                          className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 cursor-pointer"
                          title="حذف الإذاعة"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Ready Templates Library */}
        {activeTab === 'library' && (
          <RadioLibraryTab
            templates={libraryTemplates}
            onOpenNewTemplate={openNewTemplateModal}
            onUseTemplate={openFromTemplate}
            onDeleteTemplate={handleDeleteTemplate}
          />
        )}
      </div>

      <RadioBroadcastModal
        open={showModal}
        mode={modalMode}
        form={form}
        setForm={setForm}
        categories={categories}
        saving={saving}
        onSubmit={handleSaveModal}
        onClose={() => setShowModal(false)}
      />

      <RadioPrintModal
        item={printItem}
        schoolName={schoolName}
        onClose={() => setPrintItem(null)}
      />
    </div>
  );
}
