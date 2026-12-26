import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';
import {
  AcademicCapIcon,
  CheckBadgeIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  PlusIcon,
  PrinterIcon,
  SparklesIcon,
  TrashIcon,
  UserPlusIcon,
  UsersIcon,
  VideoCameraIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import TrainingCertificateModal from './TrainingCertificateModal';
import EmbeddedMeetingModal from '../../Common/EmbeddedMeetingModal';
import { generateJitsiRoomUrl } from '../../../utils/jitsi';

function isHttpUrl(val) {
  return /^https?:\/\//i.test(String(val || '').trim());
}

const STATUS_BADGE = {
  upcoming: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300',
  ongoing: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300',
};

export default function TrainingHallWorkspace({
  schoolName = '',
  principalName = '',
  staff = [],
  deliveryModes = [],
  statuses = [],
}) {
  const { props } = usePage();
  const jitsiConfig = props?.jitsi || { domain: 'meet.jit.si', room_prefix: 'saad-school' };

  const [workshops, setWorkshops] = useState([]);
  const [stats, setStats] = useState({ total_workshops: 0, total_hours: 0, total_attendees: 0, total_certificates: 0 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    trainer_name: '',
    delivery_mode: deliveryModes[0]?.value || 'in_person',
    workshop_date: new Date().toISOString().slice(0, 10),
    hours: 3,
    location_or_link: '',
    status: 'upcoming',
    description: '',
  });

  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeUserId, setAttendeeUserId] = useState('');
  const [certPreview, setCertPreview] = useState(null);
  const [activeMeetingEmbed, setActiveMeetingEmbed] = useState(null);
  const [editingLink, setEditingLink] = useState('');
  const [savingLink, setSavingLink] = useState(false);

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchWorkshops = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/training-hall/records');
      const list = data.workshops || [];
      setWorkshops(list);
      setStats(data.stats || {});
      if (selected) {
        const fresh = list.find((w) => w.id === selected.id);
        if (fresh) setSelected(fresh);
      }
    } catch {
      showToast('تعذّر تحميل الورش التدريبية.', 'error');
    } finally {
      setLoading(false);
    }
  }, [selected?.id]);

  useEffect(() => {
    fetchWorkshops();
  }, [fetchWorkshops]);

  useEffect(() => {
    setEditingLink(selected?.location_or_link || '');
  }, [selected?.id, selected?.location_or_link]);

  const handleSaveWorkshopLink = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSavingLink(true);
    try {
      await axios.put(`/principal/training-hall/${selected.id}`, {
        location_or_link: editingLink.trim() || null,
      });
      showToast('تم حفظ رابط الاجتماع بنجاح.');
      fetchWorkshops();
    } catch {
      showToast('تعذّر حفظ رابط الاجتماع.', 'error');
    } finally {
      setSavingLink(false);
    }
  };

  const handleGenerateJitsiForForm = () => {
    const url = generateJitsiRoomUrl({
      domain: jitsiConfig.domain,
      prefix: jitsiConfig.room_prefix,
      type: 'training',
    });
    setForm((prev) => ({ ...prev, location_or_link: url }));
  };

  const handleGenerateAndSaveJitsiForSelected = async () => {
    if (!selected) return;
    const url = generateJitsiRoomUrl({
      domain: jitsiConfig.domain,
      prefix: jitsiConfig.room_prefix,
      type: 'training',
    });
    setEditingLink(url);
    setSavingLink(true);
    try {
      await axios.put(`/principal/training-hall/${selected.id}`, {
        location_or_link: url,
      });
      showToast('تم إنشاء غرفة التدريب الداخلية (Jitsi) وحفظ الرابط بنجاح.');
      fetchWorkshops();
    } catch {
      showToast('تعذّر حفظ رابط الغرفة.', 'error');
    } finally {
      setSavingLink(false);
    }
  };

  const handleAutoAttendWorkshop = useCallback(
    async ({ displayName, userId }) => {
      if (!activeMeetingEmbed?.workshopId || !displayName) return { recorded: false };
      const { data } = await axios.post(
        `/principal/training-hall/${activeMeetingEmbed.workshopId}/auto-attend`,
        { attendee_name: displayName, user_id: userId || null }
      );
      if (data?.recorded) {
        showToast(`تم تسجيل حضور المتدرب «${displayName}» وإصدار الشهادة تلقائياً.`);
        fetchWorkshops();
      }
      return data;
    },
    [activeMeetingEmbed?.workshopId, fetchWorkshops]
  );

  const handleCopyWorkshopLink = async (link) => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      showToast('تم نسخ رابط التدريب لمشاركته مع المتدربين.');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('تعذّر نسخ الرابط.', 'error');
    }
  };

  const handleSaveWorkshop = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.post('/principal/training-hall', {
        ...form,
        hours: Number(form.hours || 3),
      });
      showToast(data.message || 'تم جدولة الورشة التدريبية.');
      setShowModal(false);
      setForm({
        title: '',
        trainer_name: '',
        delivery_mode: deliveryModes[0]?.value || 'in_person',
        workshop_date: new Date().toISOString().slice(0, 10),
        hours: 3,
        location_or_link: '',
        status: 'upcoming',
        description: '',
      });
      fetchWorkshops();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات الورشة.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAttendee = async (e) => {
    e.preventDefault();
    if (!selected) return;

    const chosenStaff = staff.find((u) => String(u.id) === String(attendeeUserId));
    const finalName = chosenStaff ? chosenStaff.name : attendeeName.trim();
    if (!finalName) return;

    try {
      const { data } = await axios.post(`/principal/training-hall/${selected.id}/attendees`, {
        user_id: chosenStaff ? chosenStaff.id : null,
        attendee_name: finalName,
        attendee_role: 'منسوب المدرسة',
        attended: true,
      });
      showToast(data.message || 'تم تسجيل المتدرب وإصدار الشهادة.');
      setAttendeeName('');
      setAttendeeUserId('');
      fetchWorkshops();
    } catch {
      showToast('تعذّر تسجيل المتدرب.', 'error');
    }
  };

  const handleToggleAttendance = async (attendeeId) => {
    try {
      await axios.post(`/principal/training-hall/attendees/${attendeeId}/toggle`);
      fetchWorkshops();
    } catch {
      showToast('تعذّر تحديث الحضور.', 'error');
    }
  };

  const handleRemoveAttendee = async (attendeeId) => {
    if (!(await confirmDialog('هل أنت متأكد من إزالة هذا المتدرب من الورشة التدريبية؟'))) return;
    try {
      await axios.delete(`/principal/training-hall/attendees/${attendeeId}`);
      fetchWorkshops();
    } catch {
      showToast('تعذّر حذف المتدرب.', 'error');
    }
  };

  const handleDeleteWorkshop = async (id) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذه الورشة التدريبية؟'))) return;
    try {
      await axios.delete(`/principal/training-hall/${id}`);
      if (selected?.id === id) setSelected(null);
      showToast('تم حذف الورشة بنجاح.');
      fetchWorkshops();
    } catch {
      showToast('تعذّر حذف الورشة.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 print:hidden">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            قاعة التدريب الإلكتروني والتطوير المهني والشهادات
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — جدولة الورش التدريبية، رصد حضور المعلمين، وإصدار الشهادات والشارات الرقمية المعتمدة.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold"
        >
          <PlusIcon className="w-4 h-4" />
          <span>ورشة تدريبية جديدة</span>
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
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>الورش التدريبية</span>
            <AcademicCapIcon className="w-5 h-5 text-[#1B5E4B]" />
          </div>
          <div className="mt-1 text-xl font-bold tabular-nums">{stats.total_workshops || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>الساعات التدريبية</span>
            <ClockIcon className="w-5 h-5 text-sky-600" />
          </div>
          <div className="mt-1 text-xl font-bold tabular-nums">{stats.total_hours || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>المتدربون الحاضرون</span>
            <UsersIcon className="w-5 h-5 text-amber-600" />
          </div>
          <div className="mt-1 text-xl font-bold tabular-nums">{stats.total_attendees || 0}</div>
        </div>

        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5A6577]">
            <span>الشهادات الصادرة</span>
            <CheckBadgeIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-1 text-xl font-bold tabular-nums text-emerald-600">{stats.total_certificates || 0}</div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 print:hidden">
        <div className="lg:col-span-5 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">قائمة الورش والدورات</h2>
          {loading ? (
            <div className="py-8 text-center text-xs text-[#5A6577]">جاري التحميل...</div>
          ) : workshops.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#5A6577]">لا توجد ورش تدريبية مسجلة بعد.</div>
          ) : (
            <div className="space-y-2.5">
              {workshops.map((w) => (
                <div
                  key={w.id}
                  onClick={() => setSelected(w)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition ${
                    selected?.id === w.id
                      ? 'border-[#1B5E4B] bg-[#EEF5F2]/60 dark:bg-[#1F332C]/50'
                      : 'border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#F9FAFB] dark:hover:bg-[#22272D]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-xs text-[#1A202C] dark:text-[#ECEFF4]">{w.title}</div>
                    <button type="button" onClick={(e) => { e.stopPropagation(); handleDeleteWorkshop(w.id); }} className="text-rose-600">
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-[#5A6577] mt-1">
                    المدرب: {w.trainer_name} • {w.hours} ساعات • {w.delivery_mode_label}
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[11px]">
                    <span className="tabular-nums text-[#5A6577]">{w.workshop_date}</span>
                    <span className={`px-2 py-0.5 rounded-full border font-semibold ${STATUS_BADGE[w.status] || ''}`}>
                      {w.status_label} ({w.attendees?.length || 0} متدرب)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
          {!selected ? (
            <div className="py-16 text-center text-xs text-[#5A6577]">
              اختر ورشة تدريبية لإدارة كشف الحضور وإصدار وطباعة الشهادات الرقمية.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
                <div>
                  <h2 className="text-base font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">{selected.title}</h2>
                  <div className="text-xs text-[#5A6577] mt-1">
                    المدرب: <strong>{selected.trainer_name}</strong> • التاريخ: <span className="tabular-nums">{selected.workshop_date}</span> • {selected.hours} ساعات تدريبية • {selected.delivery_mode_label}
                  </div>
                  {selected.location_or_link && !isHttpUrl(selected.location_or_link) && (
                    <div className="text-[11px] text-[#5A6577] mt-0.5">المقر: {selected.location_or_link}</div>
                  )}
                </div>

                {isHttpUrl(selected.location_or_link) && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveMeetingEmbed({
                        workshopId: selected.id,
                        url: selected.location_or_link,
                        title: selected.title,
                        subtitle: `المدرب: ${selected.trainer_name} — ${selected.workshop_date}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    <VideoCameraIcon className="w-4 h-4" />
                    <span>الانضمام للميتنج</span>
                  </button>
                )}
              </div>

              {/* Quick Meeting Link Editor for Online / Hybrid Workshops */}
              {(selected.delivery_mode === 'online' || selected.delivery_mode === 'hybrid') && (
                <form onSubmit={handleSaveWorkshopLink} className="flex flex-wrap items-center gap-2 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] p-2.5">
                  <VideoCameraIcon className="w-4 h-4 text-sky-600 shrink-0" />
                  <input
                    type="url"
                    dir="ltr"
                    value={editingLink}
                    onChange={(e) => setEditingLink(e.target.value)}
                    placeholder={`https://${jitsiConfig.domain}/...`}
                    className="flex-1 min-w-[200px] rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] text-xs px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    disabled={savingLink}
                    onClick={handleGenerateAndSaveJitsiForSelected}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                  >
                    <SparklesIcon className="w-3.5 h-3.5" />
                    <span>إنشاء غرفة Jitsi</span>
                  </button>
                  {isHttpUrl(selected.location_or_link) && (
                    <button
                      type="button"
                      onClick={() => handleCopyWorkshopLink(selected.location_or_link)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] hover:bg-[#F3F5F7] text-[11px] font-bold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
                    >
                      {copiedLink ? (
                        <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedLink ? 'تم النسخ' : 'نسخ'}</span>
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingLink}
                    className="px-3 py-1.5 rounded-md bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-[11px] font-bold cursor-pointer disabled:opacity-60"
                  >
                    {savingLink ? 'حفظ...' : 'حفظ الرابط'}
                  </button>
                </form>
              )}

              {/* Add Attendee Form */}
              <form onSubmit={handleAddAttendee} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <select
                  value={attendeeUserId}
                  onChange={(e) => setAttendeeUserId(e.target.value)}
                  className="sm:col-span-5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                >
                  <option value="">— اختر من منسوبي المدرسة —</option>
                  {staff.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <input
                  type="text"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  placeholder="أو اكتب اسم متدرب يدوياً..."
                  className="sm:col-span-4 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold"
                >
                  <UserPlusIcon className="w-4 h-4" />
                  <span>تسجيل حضور</span>
                </button>
              </form>

              {/* Attendees List */}
              <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg">
                {(selected.attendees || []).length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#5A6577]">لم يتم تسجيل متدربين في هذه الورشة بعد.</div>
                ) : (
                  selected.attendees.map((a) => (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
                      <div>
                        <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{a.attendee_name}</div>
                        <div className="text-[11px] text-[#5A6577] font-mono">
                          {a.certificate_code ? `شهادة: ${a.certificate_code}` : 'غير حاضر'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAttendance(a.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${a.attended ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                        >
                          {a.attended ? 'حاضر ✓' : 'غائب'}
                        </button>
                        {a.certificate_code && (
                          <button
                            type="button"
                            onClick={() => setCertPreview({ workshop: selected, attendee: a })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF5F2] text-[#1B5E4B] font-bold text-[11px]"
                          >
                            <PrinterIcon className="w-3.5 h-3.5" />
                            <span>الشهادة</span>
                          </button>
                        )}
                        <button type="button" onClick={() => handleRemoveAttendee(a.id)} className="text-rose-600 p-1">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create Workshop */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036]">
              <h3 className="text-sm font-bold">جدولة ورشة تدريبية جديدة</h3>
              <button type="button" onClick={() => setShowModal(false)}><XMarkIcon className="w-5 h-5 text-[#5A6577]" /></button>
            </div>
            <form onSubmit={handleSaveWorkshop} className="p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">عنوان الورشة / البرنامج *</label>
                  <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">المدرب *</label>
                  <input type="text" required value={form.trainer_name} onChange={(e) => setForm({ ...form, trainer_name: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">نمط التدريب *</label>
                  <select value={form.delivery_mode} onChange={(e) => setForm({ ...form, delivery_mode: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2">
                    {deliveryModes.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">التاريخ *</label>
                  <input type="date" required value={form.workshop_date} onChange={(e) => setForm({ ...form, workshop_date: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">الساعات المعتمدة *</label>
                  <input type="number" min="1" max="100" required value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2 font-mono" />
                </div>
                <div className="sm:col-span-2">
                  {form.delivery_mode === 'online' || form.delivery_mode === 'hybrid' ? (
                    <>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block text-xs font-semibold">
                          رابط الميتنج (غرفة Jitsi داخلية أو رابط خارجي)
                        </label>
                        <button
                          type="button"
                          onClick={handleGenerateJitsiForForm}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-900/30 text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-emerald-100 text-[11px] font-bold cursor-pointer"
                        >
                          <SparklesIcon className="w-3.5 h-3.5" />
                          <span>إنشاء غرفة Jitsi تلقائياً</span>
                        </button>
                      </div>
                      <input
                        type="url"
                        dir="ltr"
                        value={form.location_or_link}
                        onChange={(e) => setForm({ ...form, location_or_link: e.target.value })}
                        placeholder={`https://${jitsiConfig.domain}/...`}
                        className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                      />
                    </>
                  ) : (
                    <>
                      <label className="block text-xs font-semibold mb-1">
                        مقر / قاعة التدريب (اختياري)
                      </label>
                      <input
                        type="text"
                        value={form.location_or_link}
                        onChange={(e) => setForm({ ...form, location_or_link: e.target.value })}
                        placeholder="مثال: قاعة مصادر التعلم"
                        className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                      />
                    </>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border text-xs font-semibold">إلغاء</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold">
                  {saving ? 'جاري الحفظ...' : 'اعتماد الورشة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <TrainingCertificateModal
        certPreview={certPreview}
        schoolName={schoolName}
        principalName={principalName}
        onClose={() => setCertPreview(null)}
      />

      <EmbeddedMeetingModal
        open={Boolean(activeMeetingEmbed)}
        url={activeMeetingEmbed?.url || ''}
        title={activeMeetingEmbed?.title || ''}
        subtitle={activeMeetingEmbed?.subtitle || ''}
        onParticipantJoin={handleAutoAttendWorkshop}
        onClose={() => setActiveMeetingEmbed(null)}
      />
    </div>
  );
}
