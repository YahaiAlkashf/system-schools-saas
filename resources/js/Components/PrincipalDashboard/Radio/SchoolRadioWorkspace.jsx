import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  BookOpenIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  DocumentDuplicateIcon,
  MegaphoneIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
  UserGroupIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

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
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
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

  const openFromTemplate = (tpl) => {
    setForm({
      title: tpl.title,
      theme_category: tpl.theme_category,
      broadcast_date: new Date().toISOString().slice(0, 10),
      supervisor_name: '',
      classroom_name: '',
      status: 'scheduled',
      segments: tpl.segments.map((s) => ({ ...s })),
      notes: '',
    });
    setShowModal(true);
  };

  const updateSegment = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      segments: prev.segments.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const addSegmentRow = () => {
    setForm((prev) => ({
      ...prev,
      segments: [...prev.segments, { title: 'فقرة إضافية', content: '', student_name: '', duration_min: 2 }],
    }));
  };

  const removeSegmentRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      segments: prev.segments.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveBroadcast = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.post('/principal/radio', form);
      showToast(data.message || 'تم حفظ الإذاعة المدرسية بنجاح.');
      setShowModal(false);
      setActiveTab('schedule');
      fetchBroadcasts();
    } catch (err) {
      showToast(err.response?.data?.message || 'يرجى التأكد من تعبئة عنوان الإذاعة ونص كل فقرة.', 'error');
    } finally {
      setSaving(false);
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

        <button
          type="button"
          onClick={() => {
            setForm({
              title: '',
              theme_category: categories[0]?.value || 'islamic_values',
              broadcast_date: new Date().toISOString().slice(0, 10),
              supervisor_name: '',
              classroom_name: '',
              status: 'scheduled',
              segments: EMPTY_SEGMENTS.map((s) => ({ ...s })),
              notes: '',
            });
            setShowModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition"
        >
          <PlusIcon className="w-4 h-4" />
          <span>إعداد إذاعة جديدة</span>
        </button>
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
            <span>مكتبة الإذاعات الجاهزة ({templates.length})</span>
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

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                      <button
                        type="button"
                        onClick={() => setPrintItem(b)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-bold hover:opacity-85"
                      >
                        <PrinterIcon className="w-4 h-4" />
                        <span>معاينة وطباعة النص</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(b.id)}
                        className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                        title="حذف الإذاعة"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Ready Templates Library */}
        {activeTab === 'library' && (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                    {tpl.theme_category_label}
                  </span>
                  <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{tpl.title}</h3>
                  <ul className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] space-y-1 list-disc list-inside">
                    {tpl.segments.map((s, i) => (
                      <li key={i}>{s.title}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openFromTemplate(tpl)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition"
                >
                  <DocumentDuplicateIcon className="w-4 h-4" />
                  <span>اعتماد وجدولة هذه الإذاعة</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Create Broadcast */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto print:hidden">
          <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden my-8">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">إعداد وجدولة إذاعة مدرسية</h3>
              <button type="button" onClick={() => setShowModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveBroadcast} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">عنوان الإذاعة *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">التصنيف *</label>
                  <select
                    value={form.theme_category}
                    onChange={(e) => setForm({ ...form, theme_category: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  >
                    {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">تاريخ التقديم</label>
                  <input
                    type="date"
                    value={form.broadcast_date}
                    onChange={(e) => setForm({ ...form, broadcast_date: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الفصل المنفّذ</label>
                  <input
                    type="text"
                    value={form.classroom_name}
                    onChange={(e) => setForm({ ...form, classroom_name: e.target.value })}
                    placeholder="مثال: ثالث ثانوي - أ"
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">المعلم المشرف</label>
                  <input
                    type="text"
                    value={form.supervisor_name}
                    onChange={(e) => setForm({ ...form, supervisor_name: e.target.value })}
                    className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">فقرات الإذاعة وتوزيع الطلاب</span>
                  <button
                    type="button"
                    onClick={addSegmentRow}
                    className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline"
                  >
                    + إضافة فقرة
                  </button>
                </div>

                {form.segments.map((seg, idx) => (
                  <div key={idx} className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] p-3 space-y-2 bg-[#FAFBFC] dark:bg-[#14171A]">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={seg.title}
                        onChange={(e) => updateSegment(idx, 'title', e.target.value)}
                        placeholder="اسم الفقرة"
                        className="rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5 font-semibold"
                      />
                      <input
                        type="text"
                        value={seg.student_name || ''}
                        onChange={(e) => updateSegment(idx, 'student_name', e.target.value)}
                        placeholder="اسم الطالب المقدم"
                        className="rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={seg.duration_min || 2}
                          onChange={(e) => updateSegment(idx, 'duration_min', Number(e.target.value || 1))}
                          className="w-20 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2 py-1.5 font-mono"
                        />
                        <span className="text-[11px] text-[#5A6577]">دقيقة</span>
                        {form.segments.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSegmentRow(idx)}
                            className="mr-auto text-rose-600 hover:underline text-[11px]"
                          >
                            حذف
                          </button>
                        )}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={seg.content}
                      onChange={(e) => updateSegment(idx, 'content', e.target.value)}
                      placeholder="نص الفقرة الكامل..."
                      className="w-full rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {saving ? 'جاري الحفظ...' : 'حفظ وجدولة الإذاعة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Script Card */}
      {printItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white text-[#1A202C] border border-[#E2E6EC] shadow-2xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] print:hidden">
              <h3 className="text-sm font-bold">بطاقة الإذاعة الصباحية للطباعة</h3>
              <button type="button" onClick={() => setPrintItem(null)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div className="text-center border-b-2 border-[#1B5E4B] pb-4">
                <div className="text-xs font-bold text-[#1B5E4B]">{schoolName} — الإذاعة المدرسية الصباحية</div>
                <h2 className="text-lg font-extrabold mt-1">{printItem.title}</h2>
                <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#5A6577] mt-2">
                  <span>التاريخ: <strong className="tabular-nums">{printItem.broadcast_date || '—'}</strong></span>
                  {printItem.classroom_name && <span>الفصل: <strong>{printItem.classroom_name}</strong></span>}
                  {printItem.supervisor_name && <span>المشرف: <strong>{printItem.supervisor_name}</strong></span>}
                </div>
              </div>

              <div className="space-y-3">
                {(printItem.segments || []).map((seg, i) => (
                  <div key={i} className="rounded-lg border border-[#E2E6EC] p-3.5 bg-[#FAFBFC]">
                    <div className="flex items-center justify-between text-xs font-bold text-[#1B5E4B] mb-1.5">
                      <span>{i + 1}. {seg.title}</span>
                      <span>
                        {seg.student_name ? `الطالب: ${seg.student_name}` : 'الطالب: ........................'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#1A202C] whitespace-pre-line">{seg.content}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] print:hidden">
                <button type="button" onClick={() => setPrintItem(null)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إغلاق</button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold"
                >
                  <PrinterIcon className="w-4 h-4" />
                  <span>طباعة النص A4</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
