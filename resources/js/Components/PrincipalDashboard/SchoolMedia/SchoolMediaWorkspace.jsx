import { useCallback, useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import axios from 'axios';
import {
  NewspaperIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

export default function SchoolMediaWorkspace({ schoolName = '', statuses = [] }) {
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    title: '',
    category: 'أخبار وفعاليات',
    channel: 'حساب المدرسة في X',
    publish_date: new Date().toISOString().slice(0, 10),
    status: 'published',
    content: '',
    media_link: '',
    coordinator_name: '',
  });

  const fetchPosts = useCallback(async () => {
    try {
      const { data } = await axios.get('/principal/school-media/records');
      setPosts(data.posts || []);
      setStats(data.stats || {});
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/school-media', form);
      setFeedback(data.message);
      setTimeout(() => setFeedback(null), 4000);
      setForm({ title: '', category: 'أخبار وفعاليات', channel: 'حساب المدرسة في X', publish_date: new Date().toISOString().slice(0, 10), status: 'published', content: '', media_link: '', coordinator_name: '' });
      fetchPosts();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            حقيبة الإعلام المدرسي والاتصال المؤسسي
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — توثيق الأخبار والفعاليات المدرسية، خطة النشر الرقمي، وطباعة النشرة الإخبارية الدورية A4.
          </p>
        </div>

        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold print:hidden">
          <PrinterIcon className="w-4 h-4" />
          <span>طباعة النشرة الإعلامية A4</span>
        </button>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-lg text-xs font-semibold border bg-emerald-50 border-emerald-200 text-emerald-800 print:hidden">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs text-[#5A6577]">إجمالي التغطيات</div>
          <div className="text-xl font-bold tabular-nums mt-1">{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs text-[#5A6577]">المنشورة والموثقة</div>
          <div className="text-xl font-bold text-emerald-600 tabular-nums mt-1">{stats.published}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border rounded-xl p-4">
          <div className="text-xs text-[#5A6577]">مسودات</div>
          <div className="text-xl font-bold text-amber-600 tabular-nums mt-1">{stats.drafts}</div>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-[#1C2024] border rounded-xl p-5 space-y-3 print:hidden">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B]">
          <NewspaperIcon className="w-4 h-4" />
          <span>إضافة خبر / تغطية إعلامية جديدة</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="text" required placeholder="عنوان الخبر أو الفعالية *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <input type="date" required value={form.publish_date} onChange={(e) => setForm({ ...form, publish_date: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <input type="text" required placeholder="التصنيف (أخبار، تكريم، مناسبات)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <input type="text" placeholder="قناة النشر (X / سناب / الموقع)" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]">
            {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <textarea rows={3} required placeholder="نص الخبر الصحفي والتغطية *" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
        <div className="flex justify-end">
          <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
            <PlusIcon className="w-4 h-4" />
            <span>حفظ وتوثيق الخبر</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((p) => (
          <div key={p.id} className="bg-white dark:bg-[#1C2024] border rounded-xl p-4 flex flex-col justify-between gap-2 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#EEF5F2] text-[#1B5E4B] font-bold text-[10px]">{p.category} • {p.status_label}</span>
                <button type="button" onClick={async () => { if (!(await confirmDialog(`هل أنت متأكد من حذف المنشور "${p.title || ''}"؟`))) return; await axios.delete(`/principal/school-media/${p.id}`); fetchPosts(); }} className="text-rose-600 print:hidden">
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
              <h3 className="text-sm font-bold">{p.title}</h3>
              <p className="text-[#4A5568] dark:text-[#CBD5E1] leading-relaxed whitespace-pre-line">{p.content}</p>
            </div>
            <div className="text-[11px] text-[#5A6577] pt-2 border-t flex justify-between">
              <span>{p.channel || 'الإعلام المدرسي'}</span>
              <span className="tabular-nums">{p.publish_date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
