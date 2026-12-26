import { useCallback, useEffect, useState } from 'react';
import { confirmDialog } from '../../../Context/ConfirmContext';
import axios from 'axios';
import {
  ArrowTopRightOnSquareIcon,
  GlobeAltIcon,
  PlusIcon,
  RocketLaunchIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

export default function PlatformsHubWorkspace({ schoolName = '', platforms = [], statuses = [] }) {
  const [activeTab, setActiveTab] = useState('platforms');
  const [search, setSearch] = useState('');
  const [initiatives, setInitiatives] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const [form, setForm] = useState({
    pillar: 'المدرسة الخضراء والاستدامة 2030',
    title: '',
    owner_name: '',
    progress_pct: 50,
    status: 'active',
    description: '',
  });

  const fetchInitiatives = useCallback(async () => {
    try {
      const { data } = await axios.get('/principal/platforms-hub/initiatives');
      setInitiatives(data.initiatives || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchInitiatives();
  }, [fetchInitiatives]);

  const filteredPlatforms = platforms.filter((p) => {
    const q = search.trim();
    if (!q) return true;
    return p.name.includes(q) || p.cat.includes(q) || p.desc.includes(q);
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/platforms-hub/initiatives', {
        ...form,
        progress_pct: Number(form.progress_pct || 0),
      });
      setFeedback(data.message);
      setTimeout(() => setFeedback(null), 4000);
      setForm({ pillar: 'المدرسة الخضراء والاستدامة 2030', title: '', owner_name: '', progress_pct: 50, status: 'active', description: '' });
      fetchInitiatives();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
          دليل المنصات الوزارية الموحد (18 منصة) ومختبر مبادرات رؤية 2030
        </h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
          {schoolName} — وصول مباشر لجميع المنصات التعليمية الوطنية ومتابعة مبادرات التحول الرقمي والمدرسة الخضراء وأولمبياد إبداع.
        </p>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-lg text-xs font-semibold border bg-emerald-50 border-emerald-200 text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        <div className="flex flex-wrap gap-2 px-5 py-3 border-b">
          <button
            type="button"
            onClick={() => setActiveTab('platforms')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold ${activeTab === 'platforms' ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] hover:bg-[#F3F5F7]'}`}
          >
            <GlobeAltIcon className="w-4 h-4" />
            <span>دليل المنصات الوطنية ({platforms.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vision')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold ${activeTab === 'vision' ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] hover:bg-[#F3F5F7]'}`}
          >
            <RocketLaunchIcon className="w-4 h-4" />
            <span>مختبر مبادرات رؤية 2030 ({initiatives.length})</span>
          </button>
        </div>

        {activeTab === 'platforms' && (
          <div className="p-5 space-y-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث في المنصات الرسمية (نور، مدرستي، فارس، نافس، قياس...)"
              className="w-full sm:w-96 rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPlatforms.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3 hover:border-[#1B5E4B] transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B]">{p.cat}</span>
                      <ArrowTopRightOnSquareIcon className="w-4 h-4 text-[#5A6577] group-hover:text-[#1B5E4B]" />
                    </div>
                    <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{p.name}</h3>
                    <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] leading-relaxed">{p.desc}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'vision' && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleSave} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={form.pillar} onChange={(e) => setForm({ ...form, pillar: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  <option value="المدرسة الخضراء والاستدامة 2030">المدرسة الخضراء والاستدامة 2030</option>
                  <option value="أولمبياد إبداع والموهبة">أولمبياد إبداع والموهبة</option>
                  <option value="المواطنة الرقمية والأمن السيبراني">المواطنة الرقمية والأمن السيبراني</option>
                  <option value="التحول الرقمي والتعلم النشط">التحول الرقمي والتعلم النشط</option>
                  <option value="جودة الحياة والصحة المدرسية">جودة الحياة والصحة المدرسية</option>
                </select>
                <input type="text" required placeholder="عنوان المبادرة المدرسية *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" placeholder="المسؤول عن المبادرة" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <input type="number" min="0" max="100" value={form.progress_pct} onChange={(e) => setForm({ ...form, progress_pct: e.target.value })} placeholder="نسبة الإنجاز %" className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#1C2024]" />
                <button type="submit" className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
                  <PlusIcon className="w-4 h-4" />
                  <span>إضافة مبادرة 2030</span>
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {initiatives.map((i) => (
                <div key={i.id} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] flex justify-between items-start gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B]">{i.pillar}</span>
                    <div className="font-bold text-sm">{i.title}</div>
                    <div className="text-[#5A6577]">الحالة: {i.status_label} • الإنجاز: <strong>{i.progress_pct}%</strong> {i.owner_name ? `• ${i.owner_name}` : ''}</div>
                  </div>
                  <button type="button" onClick={async () => { if (!(await confirmDialog(`هل أنت متأكد من حذف مبادرة "${i.title || ''}"؟`))) return; await axios.delete(`/principal/platforms-hub/initiatives/${i.id}`); fetchInitiatives(); }} className="text-rose-600">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
