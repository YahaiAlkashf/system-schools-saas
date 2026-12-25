import { useCallback, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import { confirmDialog } from '../../../Context/ConfirmContext';
import {
  CheckCircleIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  HandThumbDownIcon,
  HandThumbUpIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  PrinterIcon,
  SparklesIcon,
  TrashIcon,
  VideoCameraIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import EmbeddedMeetingModal from '../../Common/EmbeddedMeetingModal';
import { generateJitsiRoomUrl } from '../../../utils/jitsi';

const STATUS_BADGE = {
  scheduled: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300',
};

function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MeetingsRoomWorkspace({ schoolName = '', statuses = [] }) {
  const { props } = usePage();
  const jitsiConfig = props?.jitsi || { domain: 'meet.jit.si', room_prefix: 'saad-school' };

  const [meetings, setMeetings] = useState([]);
  const [stats, setStats] = useState({ total_meetings: 0, scheduled: 0, in_progress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Live agenda countdown timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [activeAgendaTitle, setActiveAgendaTitle] = useState('');

  const emptyForm = () => ({
    title: '',
    committee_name: '',
    meeting_date: new Date().toISOString().slice(0, 10),
    start_time: '10:00',
    meeting_link: '',
    chairperson_name: '',
    status: 'scheduled',
    attendees_text: '',
    agenda_items: [],
    polls_text: '',
    summary_minutes: '',
  });

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [activeMeetingEmbed, setActiveMeetingEmbed] = useState(null);

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/meetings-room/records');
      const list = data.meetings || [];
      setMeetings(list);
      setStats(data.stats || {});
      if (selected) {
        const fresh = list.find((m) => m.id === selected.id);
        if (fresh) setSelected(fresh);
      }
    } catch {
      showToast('تعذّر تحميل الاجتماعات.', 'error');
    } finally {
      setLoading(false);
    }
  }, [selected?.id]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const startAgendaTimer = (item) => {
    if (!item.duration_min) return;
    setActiveAgendaTitle(item.title);
    setSecondsLeft(Number(item.duration_min) * 60);
    setTimerRunning(true);
  };

  const addAgendaRow = () => {
    setForm((prev) => ({
      ...prev,
      agenda_items: [...prev.agenda_items, { title: '', duration_min: '' }],
    }));
  };

  const updateAgendaRow = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      agenda_items: prev.agenda_items.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };

  const removeAgendaRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      agenda_items: prev.agenda_items.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveMeeting = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const attendees = form.attendees_text
        .split(/[،,\n]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const agenda_items = form.agenda_items
        .filter((row) => row.title.trim())
        .map((row) => ({
          title: row.title.trim(),
          duration_min: row.duration_min !== '' && Number(row.duration_min) > 0 ? Number(row.duration_min) : null,
          decision: '',
          done: false,
        }));

      const polls = form.polls_text
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((question) => ({ question, yes: 0, no: 0, abstain: 0 }));

      const { data } = await axios.post('/principal/meetings-room', {
        title: form.title,
        committee_name: form.committee_name || null,
        meeting_date: form.meeting_date,
        start_time: form.start_time,
        meeting_link: form.meeting_link || null,
        chairperson_name: form.chairperson_name || null,
        status: form.status,
        attendees,
        agenda_items,
        polls,
        summary_minutes: form.summary_minutes || null,
      });
      showToast(data.message || 'تم جدولة الاجتماع بنجاح.');
      setForm(emptyForm());
      setShowModal(false);
      fetchMeetings();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الاجتماع.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleVote = async (meetingId, pollIndex, choice) => {
    try {
      await axios.post(`/principal/meetings-room/${meetingId}/vote`, { poll_index: pollIndex, choice });
      showToast('تم تسجيل صوتك الإلكتروني.');
      fetchMeetings();
    } catch {
      showToast('تعذّر تسجيل التصويت.', 'error');
    }
  };

  const handleUpdateSelected = async (patch) => {
    if (!selected) return;
    try {
      await axios.put(`/principal/meetings-room/${selected.id}`, patch);
      showToast('تم حفظ تحديثات الاجتماع والمحضر.');
      fetchMeetings();
    } catch {
      showToast('تعذّر حفظ التحديثات.', 'error');
    }
  };

  const handleGenerateJitsiForForm = () => {
    const url = generateJitsiRoomUrl({
      domain: jitsiConfig.domain,
      prefix: jitsiConfig.room_prefix,
      type: 'meeting',
    });
    setForm((prev) => ({ ...prev, meeting_link: url }));
  };

  const handleCreateInternalRoomForSelected = async () => {
    if (!selected) return;
    const url = generateJitsiRoomUrl({
      domain: jitsiConfig.domain,
      prefix: jitsiConfig.room_prefix,
      type: 'meeting',
    });
    await handleUpdateSelected({ meeting_link: url });
  };

  const handleAutoAttendMeeting = useCallback(
    async ({ displayName }) => {
      if (!activeMeetingEmbed?.meetingId || !displayName) return { recorded: false };
      const { data } = await axios.post(
        `/principal/meetings-room/${activeMeetingEmbed.meetingId}/auto-attend`,
        { attendee_name: displayName }
      );
      if (data?.recorded) {
        showToast(`تم تسجيل حضور «${displayName}» في الاجتماع تلقائياً.`);
        fetchMeetings();
      }
      return data;
    },
    [activeMeetingEmbed?.meetingId, fetchMeetings]
  );

  const handleCopyMeetingLink = async (link) => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      showToast('تم نسخ رابط الاجتماع لمشاركته مع الحضور.');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('تعذّر نسخ الرابط.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDialog({
      title: 'حذف الاجتماع',
      message: 'هل أنت متأكد من حذف هذا الاجتماع وجميع محاضره؟ لا يمكن التراجع عن هذا الإجراء.',
      confirmText: 'نعم، احذف الاجتماع',
      variant: 'danger',
    }))) return;
    try {
      await axios.delete(`/principal/meetings-room/${id}`);
      if (selected?.id === id) setSelected(null);
      showToast('تم حذف الاجتماع.');
      fetchMeetings();
    } catch {
      showToast('تعذّر حذف الاجتماع.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            غرفة الاجتماعات الافتراضية وإدارة المحاضر الذكية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — إدارة جدول الأعمال بمؤقتات حية، التصويت الإلكتروني على القرارات، وتوليد محضر الاجتماع الرسمي A4.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
        >
          <PlusIcon className="w-4 h-4" />
          <span>اجتماع جديد</span>
        </button>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border print:hidden ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">إجمالي الاجتماعات</div>
          <div className="mt-1 text-xl font-bold tabular-nums">{stats.total_meetings || 0}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">مجدولة</div>
          <div className="mt-1 text-xl font-bold tabular-nums text-sky-600">{stats.scheduled || 0}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">جارية الآن</div>
          <div className="mt-1 text-xl font-bold tabular-nums text-amber-600">{stats.in_progress || 0}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="text-xs font-semibold text-[#5A6577] dark:text-[#9AA3AF]">مكتملة وموثقة</div>
          <div className="mt-1 text-xl font-bold tabular-nums text-emerald-600">{stats.completed || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Meetings List */}
        <div className="lg:col-span-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-3 print:hidden">
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">قائمة الاجتماعات</h2>
          {loading ? (
            <div className="py-8 text-center text-xs text-[#5A6577]">جاري التحميل...</div>
          ) : meetings.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#5A6577]">لا توجد اجتماعات مسجلة بعد.</div>
          ) : (
            <div className="space-y-2.5">
              {meetings.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setSelected(m)}
                  className={`p-3 rounded-lg border cursor-pointer transition ${
                    selected?.id === m.id
                      ? 'border-[#1B5E4B] bg-[#EEF5F2]/60 dark:bg-[#1F332C]/50'
                      : 'border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#F9FAFB] dark:hover:bg-[#22272D]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-xs text-[#1A202C] dark:text-[#ECEFF4]">{m.title}</div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleDelete(m.id); }}
                      className="text-rose-600 hover:opacity-75"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-[#5A6577]">
                    <span className="tabular-nums">{m.meeting_date}</span>
                    <span className={`px-2 py-0.5 rounded-full border font-semibold ${STATUS_BADGE[m.status] || ''}`}>
                      {m.status_label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Meeting Room / Minutes */}
        <div className="lg:col-span-8 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
          {!selected ? (
            <div className="py-16 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              اختر اجتماعاً من القائمة لعرض غرفة الإدارة والمؤقت والتصويت ومحضر الاجتماع الرسمي.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-4">
                <div>
                  <div className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{schoolName} — {selected.committee_name}</div>
                  <h2 className="text-base font-extrabold text-[#1A202C] dark:text-[#ECEFF4] mt-0.5">{selected.title}</h2>
                  <div className="text-xs text-[#5A6577] mt-1 tabular-nums">
                    التاريخ: {selected.meeting_date} {selected.start_time ? `• الساعة: ${selected.start_time}` : ''} • رئيس الاجتماع: {selected.chairperson_name}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  {selected.meeting_link ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMeetingEmbed({
                            meetingId: selected.id,
                            url: selected.meeting_link,
                            title: selected.title,
                            subtitle: `${selected.committee_name || schoolName} — ${selected.meeting_date}${selected.start_time ? ` (${selected.start_time})` : ''}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <VideoCameraIcon className="w-4 h-4" />
                        <span>الانضمام للميتنج</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyMeetingLink(selected.meeting_link)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] hover:bg-[#F3F5F7] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
                        title="نسخ رابط الدعوة"
                      >
                        {copiedLink ? (
                          <ClipboardDocumentCheckIcon className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ClipboardDocumentIcon className="w-4 h-4" />
                        )}
                        <span>{copiedLink ? 'تم النسخ' : 'نسخ الرابط'}</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCreateInternalRoomForSelected}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <SparklesIcon className="w-4 h-4" />
                      <span>إنشاء غرفة اجتماع داخلية</span>
                    </button>
                  )}
                  <select
                    value={selected.status}
                    onChange={(e) => handleUpdateSelected({ status: e.target.value })}
                    className="rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold px-2.5 py-1.5"
                  >
                    {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold"
                  >
                    <PrinterIcon className="w-4 h-4" />
                    <span>طباعة المحضر A4</span>
                  </button>
                </div>
              </div>

              {/* Live Timer Bar (shown only when agenda items have durations) */}
              {(selected.agenda_items || []).some((i) => i.duration_min) && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#1B5E4B] text-white px-4 py-3 print:hidden">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <ClockIcon className="w-5 h-5 text-emerald-200" />
                    <span>{activeAgendaTitle || 'مؤقت بنود جدول الأعمال'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-lg font-extrabold tabular-nums">{formatTimer(secondsLeft)}</span>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25"
                    >
                      {timerRunning ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Attendees */}
              {selected.attendees?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] mb-2">الحضور ({selected.attendees.length})</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.attendees.map((name, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F3F5F7] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Agenda Items */}
              {selected.agenda_items?.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">جدول الأعمال والقرارات</h3>
                  {selected.agenda_items.map((item, idx) => (
                    <div key={idx} className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] p-3 bg-[#FAFBFC] dark:bg-[#14171A] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <CheckCircleIcon className={`w-4 h-4 ${item.done ? 'text-emerald-600' : 'text-[#9AA3AF]'}`} />
                          <span>
                            {idx + 1}. {item.title}
                            {item.duration_min ? ` (${item.duration_min} د)` : ''}
                          </span>
                        </div>
                        {item.duration_min && (
                          <button
                            type="button"
                            onClick={() => startAgendaTimer(item)}
                            className="px-2 py-1 rounded-md bg-[#EEF5F2] text-[#1B5E4B] text-[11px] font-bold print:hidden cursor-pointer"
                          >
                            تشغيل المؤقت
                          </button>
                        )}
                      </div>
                      {item.decision && <div className="text-xs text-[#4A5568] dark:text-[#CBD5E1]">القرار: {item.decision}</div>}
                    </div>
                  ))}
                </div>
              )}

              {/* Electronic Voting Polls */}
              {selected.polls?.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">التصويت الإلكتروني على القرارات</h3>
                  {selected.polls.map((poll, idx) => {
                    const total = (poll.yes || 0) + (poll.no || 0) + (poll.abstain || 0);
                    const yesPct = total > 0 ? Math.round(((poll.yes || 0) / total) * 100) : 0;
                    return (
                      <div key={idx} className="rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] p-3.5 bg-[#FAFBFC] dark:bg-[#14171A] space-y-2.5">
                        <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">{poll.question}</div>
                        <div className="flex flex-wrap items-center gap-2 print:hidden">
                          <button type="button" onClick={() => handleVote(selected.id, idx, 'yes')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-bold">
                            <HandThumbUpIcon className="w-3.5 h-3.5" /> موافق ({poll.yes || 0})
                          </button>
                          <button type="button" onClick={() => handleVote(selected.id, idx, 'no')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-600 text-white text-[11px] font-bold">
                            <HandThumbDownIcon className="w-3.5 h-3.5" /> معارض ({poll.no || 0})
                          </button>
                          <button type="button" onClick={() => handleVote(selected.id, idx, 'abstain')} className="px-2.5 py-1 rounded-md bg-slate-500 text-white text-[11px] font-bold">
                            ممتنع ({poll.abstain || 0})
                          </button>
                        </div>
                        <div className="text-[11px] text-[#5A6577] tabular-nums">
                          إجمالي الأصوات: {total} — نسبة الموافقة: <strong className="text-emerald-700">{yesPct}%</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Minutes Summary */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">التوصيات الختامية ومحضر الاجتماع</label>
                <textarea
                  rows={3}
                  defaultValue={selected.summary_minutes || ''}
                  onBlur={(e) => {
                    if (e.target.value !== (selected.summary_minutes || '')) {
                      handleUpdateSelected({ summary_minutes: e.target.value });
                    }
                  }}
                  placeholder="اكتب التوصيات الختامية للاجتماع ليتم اعتمادها وطباعتها في المحضر الرسمي..."
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs p-3"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create Meeting */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto print:hidden">
          <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">جدولة اجتماع افتراضي جديد</h3>
              <button type="button" onClick={() => setShowModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveMeeting} className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">عنوان الاجتماع *</label>
                  <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثال: اجتماع مجلس المدرسة الدوري" className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">اللجنة / المجلس</label>
                  <input type="text" value={form.committee_name} onChange={(e) => setForm({ ...form, committee_name: e.target.value })} placeholder="مثال: المجلس المدرسي" className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">تاريخ الاجتماع *</label>
                  <input type="date" required value={form.meeting_date} onChange={(e) => setForm({ ...form, meeting_date: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">وقت البدء</label>
                  <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-semibold">رابط الميتنج (غرفة Jitsi داخلية أو رابط خارجي)</label>
                    <button
                      type="button"
                      onClick={handleGenerateJitsiForForm}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-900/30 text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-emerald-100 text-[11px] font-bold cursor-pointer"
                    >
                      <SparklesIcon className="w-3.5 h-3.5" />
                      <span>إنشاء غرفة Jitsi تلقائياً</span>
                    </button>
                  </div>
                  <input type="url" value={form.meeting_link} onChange={(e) => setForm({ ...form, meeting_link: e.target.value })} placeholder={`https://${jitsiConfig.domain}/...`} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" dir="ltr" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">أسماء الحضور (مفصولة بفاصلة)</label>
                <input type="text" value={form.attendees_text} onChange={(e) => setForm({ ...form, attendees_text: e.target.value })} placeholder="مثال: مدير المدرسة، وكيل الشؤون التعليمية، الموجه الطلابي" className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold">بنود جدول الأعمال (اختياري)</label>
                  <button
                    type="button"
                    onClick={addAgendaRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF5F2] text-[#1B5E4B] hover:bg-[#DCECE5] text-[11px] font-bold cursor-pointer"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                    <span>إضافة بند</span>
                  </button>
                </div>

                {form.agenda_items.length === 0 ? (
                  <p className="text-[11px] text-[#7A869A] bg-[#F7F8FA] dark:bg-[#14171A] rounded-lg px-3 py-2 border border-dashed border-[#D4DAE2] dark:border-[#323840]">
                    لا توجد بنود مضافة (اختياري — اضغط «إضافة بند» لتحديد بنود الاجتماع ومدتها إن رغبت).
                  </p>
                ) : (
                  <div className="space-y-2">
                    {form.agenda_items.map((row, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          value={row.title}
                          onChange={(e) => updateAgendaRow(idx, 'title', e.target.value)}
                          placeholder={`عنوان البند ${idx + 1}`}
                          className="flex-1 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                        />
                        <input
                          type="number"
                          min="1"
                          max="240"
                          value={row.duration_min}
                          onChange={(e) => updateAgendaRow(idx, 'duration_min', e.target.value)}
                          placeholder="دقائق (اختياري)"
                          className="w-32 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-2.5 py-2"
                        />
                        <button
                          type="button"
                          onClick={() => removeAgendaRow(idx)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="حذف البند"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">أسئلة التصويت الإلكتروني (اختياري — سطر لكل سؤال)</label>
                <textarea rows={2} value={form.polls_text} onChange={(e) => setForm({ ...form, polls_text: e.target.value })} placeholder="مثال: الموافقة على اعتماد خطة الاختبارات المحاكية؟" className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs p-2.5" />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {saving ? 'جاري الحفظ...' : 'اعتماد وجدولة الاجتماع'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <EmbeddedMeetingModal
        open={Boolean(activeMeetingEmbed)}
        url={activeMeetingEmbed?.url || ''}
        title={activeMeetingEmbed?.title || ''}
        subtitle={activeMeetingEmbed?.subtitle || ''}
        onParticipantJoin={handleAutoAttendMeeting}
        onClose={() => setActiveMeetingEmbed(null)}
      />
    </div>
  );
}
