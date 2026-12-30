import { useState } from 'react';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import PrincipalLayout from '../../Layouts/PrincipalLayout';
import AwardFormsCatalog from '../../Components/PrincipalDashboard/NationalExcellence/AwardFormsCatalog';

export default function NationalExcellence({
  schoolName = '',
  tracks = [],
  officialForms = [],
  submissions: initialSubmissions = [],
}) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [track, setTrack] = useState(tracks[0]?.value || 'distinguished_school');
  const [applicantName, setApplicantName] = useState('');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg(null);
      const { data } = await axios.post('/principal/national-excellence/submissions', {
        track,
        applicant_name: applicantName.trim(),
        title: title.trim(),
        summary: summary.trim(),
      });
      setSubmissions((prev) => [data.submission, ...prev]);
      setApplicantName('');
      setTitle('');
      setSummary('');
      setMsg(data.message);
    } catch (err) {
      setMsg(err.response?.data?.message || 'تعذر تسجيل المشاركة.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PrincipalLayout>
      <Head title="برنامج مِدراك الوطني للتميز والابتكار التعليمي" />

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4">
        <div>
          <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            برنامج مِدراك الوطني للتميز والابتكار التعليمي — {schoolName}
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            التسجيل في المنافسات الـ 10 مع توليد رمز تشفير سري (Blind Code) وحجب تلقائي لهوية المدرسة أمام المحكمين.
          </p>
        </div>

        {msg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select value={track} onChange={(e) => setTrack(e.target.value)} className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs">
            {tracks.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <input type="text" required value={applicantName} onChange={(e) => setApplicantName(e.target.value)} placeholder="اسم المرشح / الفريق..." className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
          <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان المبادرة أو المشاركة..." className="sm:col-span-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
          <textarea rows={3} required value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="ملخص المشاركة والأثر والشواهد..." className="sm:col-span-2 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2 text-xs" />
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold cursor-pointer disabled:opacity-50">
              {saving ? 'جارٍ التسجيل والتشفير...' : 'تسجيل مشاركة جديدة (MID-J01)'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-bold">مشاركات المدرسة المسجّلة ({submissions.length})</h2>
        {submissions.length === 0 ? (
          <div className="text-xs text-[#5A6577] py-4 text-center">لم يتم تسجيل مشاركات بعد.</div>
        ) : (
          <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] text-xs">
            {submissions.map((s) => (
              <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#1E3A5F] text-white font-mono text-[10px] font-bold">{s.blind_code}</span>
                    <span className="font-bold">{s.title}</span>
                  </div>
                  <div className="text-[#5A6577] mt-0.5">{s.track_label} • المرشح: {s.applicant_name}</div>
                </div>
                <div className="flex items-center gap-2">
                  {s.final_score !== null && s.final_score !== undefined && (
                    <span className="font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{s.final_score}/100</span>
                  )}
                  <span className="px-2.5 py-1 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-bold">
                    {s.status_label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AwardFormsCatalog forms={officialForms} />
    </PrincipalLayout>
  );
}
