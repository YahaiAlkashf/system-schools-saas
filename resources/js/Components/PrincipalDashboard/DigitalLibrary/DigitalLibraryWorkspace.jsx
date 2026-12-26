import { useCallback, useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import axios from 'axios';
import {
  ArrowDownTrayIcon,
  BookOpenIcon,
  LinkIcon,
  PlusIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

export default function DigitalLibraryWorkspace({ schoolName = '', resourceTypes = [] }) {
  const [resources, setResources] = useState([]);
  const [stats, setStats] = useState({ total_resources: 0, total_downloads: 0 });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    title: '',
    resource_type: resourceTypes[0]?.value || 'book',
    subject_name: '',
    grade_name: '',
    description: '',
    external_url: '',
    file: null,
  });

  const fetchResources = useCallback(async () => {
    try {
      const { data } = await axios.get('/principal/digital-library/records', {
        params: {
          resource_type: typeFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setResources(data.resources || []);
      setStats(data.stats || {});
    } catch {
      // ignore
    }
  }, [typeFilter, search]);

  useEffect(() => {
    const t = setTimeout(fetchResources, 200);
    return () => clearTimeout(t);
  }, [fetchResources]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('resource_type', form.resource_type);
      fd.append('subject_name', form.subject_name);
      if (form.grade_name) fd.append('grade_name', form.grade_name);
      if (form.description) fd.append('description', form.description);
      if (form.external_url) fd.append('external_url', form.external_url);
      if (form.file) fd.append('file', form.file);

      const { data } = await axios.post('/principal/digital-library', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback(data.message);
      setTimeout(() => setFeedback(null), 4000);
      setForm({ title: '', resource_type: resourceTypes[0]?.value || 'book', subject_name: '', grade_name: '', description: '', external_url: '', file: null });
      fetchResources();
    } catch {
      // ignore
    }
  };

  const trackAndOpen = async (res, url) => {
    try {
      await axios.post(`/principal/digital-library/${res.id}/download`);
      fetchResources();
    } catch {
      // ignore
    }
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
          المكتبة الرقمية ومستودع المعرفة الذكي
        </h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
          {schoolName} — مستودع الكتب الرقمية، أوراق العمل الإثرائية والعلاجية، الأدلة التنظيمية، ونماذج الاختبارات.
        </p>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-lg text-xs font-semibold border bg-emerald-50 border-emerald-200 text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs text-[#5A6577]">الموارد المعرفية</div>
          <div className="text-xl font-bold tabular-nums mt-1">{stats.total_resources}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs text-[#5A6577]">إجمالي التحميلات والمشاهدات</div>
          <div className="text-xl font-bold text-[#1B5E4B] tabular-nums mt-1">{stats.total_downloads}</div>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-[#1C2024] border rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B]">
          <BookOpenIcon className="w-4 h-4" />
          <span>رفع مورد معرفي جديد للمكتبة</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input type="text" required placeholder="عنوان الكتاب / الملف *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <select value={form.resource_type} onChange={(e) => setForm({ ...form, resource_type: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]">
            {resourceTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <input type="text" required placeholder="المادة *" value={form.subject_name} onChange={(e) => setForm({ ...form, subject_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <input type="text" placeholder="الصف / المرحلة" value={form.grade_name} onChange={(e) => setForm({ ...form, grade_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <input type="url" placeholder="رابط خارجي (اختياري)" value={form.external_url} onChange={(e) => setForm({ ...form, external_url: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <input type="file" onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })} className="sm:col-span-2 text-xs" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
            <PlusIcon className="w-4 h-4" />
            <span>حفظ في المكتبة الرقمية</span>
          </button>
        </div>
      </form>

      <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالعنوان، المادة، أو الصف..." className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]">
            <option value="">جميع أنواع الموارد</option>
            {resourceTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((r) => (
            <div key={r.id} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] flex flex-col justify-between gap-3 text-xs">
              <div className="space-y-1.5">
                <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 rounded-full bg-[#EEF5F2] text-[#1B5E4B] font-bold text-[10px]">{r.resource_type_label}</span>
                  <button type="button" onClick={async () => { if (!(await confirmDialog(`هل أنت متأكد من حذف المصدر "${r.title || ''}" من المكتبة الرقمية؟`))) return; await axios.delete(`/principal/digital-library/${r.id}`); fetchResources(); }} className="text-rose-600"><TrashIcon className="w-4 h-4" /></button>
                </div>
                <h3 className="text-sm font-bold">{r.title}</h3>
                <div className="text-[11px] text-[#5A6577]">{r.subject_name} {r.grade_name ? `• ${r.grade_name}` : ''}</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t text-[11px]">
                <span className="tabular-nums text-[#5A6577]">{r.downloads_count} تحميل</span>
                <div className="flex gap-2">
                  {r.file_url && (
                    <button type="button" onClick={() => trackAndOpen(r, r.file_url)} className="inline-flex items-center gap-1 font-bold text-[#1B5E4B] hover:underline">
                      <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                      <span>تحميل</span>
                    </button>
                  )}
                  {r.external_url && (
                    <button type="button" onClick={() => trackAndOpen(r, r.external_url)} className="inline-flex items-center gap-1 font-bold text-sky-600 hover:underline">
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span>فتح</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
