import { confirmDialog } from '../../../Context/ConfirmContext';
import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import QRCode from 'qrcode';
import {
  ArrowPathIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ClipboardDocumentCheckIcon,
  LinkIcon,
  PaperAirplaneIcon,
  QrCodeIcon,
  SignalIcon,
  UserCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

const MESSAGE_TEMPLATES = {
  absence_late: 'السلام عليكم ولي أمر الطالب [الاسم]، نحيطكم علماً بتسجيل غياب/تأخر اليوم، نأمل التواصل مع إدارة المدرسة لتقديم العذر.',
  permission: 'السلام عليكم، تم اعتماد استئذان الطالب [الاسم] للانصراف المبكر اليوم، نأمل الحضور لاستلامه من بوابة المدرسة.',
  waiting_class: 'السلام عليكم أ. [الاسم]، تم تكليفكم بحصة انتظار اليوم — يرجى مراجعة جدول الانتظار في المنصة.',
  approval_alert: 'تنبيه إداري: يوجد لديكم طلب بانتظار المراجعة والاعتماد في منظومة الإدارة المدرسية.',
  appointment: 'السلام عليكم، نذكّركم بموعد الاجتماع / الزيارة المدرسية المجدول لديكم.',
  general: 'السلام عليكم ورحمة الله وبركاته، تحية طيبة من إدارة المدرسة.',
};

export default function WhatsAppHubWorkspace({
  schoolName = '',
  gowaConfigured = false,
  teachers = [],
  students = [],
  messageTypes = [],
  targetTypes = [],
}) {
  const [activeTab, setActiveTab] = useState('connect');
  const [loading, setLoading] = useState(true);
  const [instance, setInstance] = useState(null);
  const [qrImage, setQrImage] = useState('');
  const [connecting, setConnecting] = useState(false);

  const [messages, setMessages] = useState([]);
  const [signLinks, setSignLinks] = useState([]);
  const [selfUpdates, setSelfUpdates] = useState([]);
  const [feedback, setFeedback] = useState(null);

  // Send message form
  const [sendForm, setSendForm] = useState({
    recipient_name: '',
    recipient_phone: '',
    message_type: 'absence_late',
    message_body: MESSAGE_TEMPLATES.absence_late,
  });
  const [sending, setSending] = useState(false);

  // Create sign link form
  const [signForm, setSignForm] = useState({
    title: 'إشعار مخالفة / مساءلة وإفادة إلكترونية',
    recipient_name: '',
    recipient_phone: '',
    document_summary: '',
    send_whatsapp: true,
  });

  // Create self-update link form
  const [updateForm, setUpdateForm] = useState({
    target_type: 'student',
    target_id: '',
    target_name: '',
    target_phone: '',
    send_whatsapp: true,
  });

  const showToast = (text, kind = 'success') => {
    setFeedback({ text, kind });
    setTimeout(() => setFeedback(null), 5000);
  };

  const renderQrFromPayload = async (imgOrText) => {
    if (!imgOrText) {
      setQrImage('');
      return;
    }
    if (imgOrText.startsWith('data:image')) {
      setQrImage(imgOrText);
      return;
    }
    try {
      const url = await QRCode.toDataURL(imgOrText, { width: 240, margin: 2 });
      setQrImage(url);
    } catch {
      setQrImage('');
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/principal/whatsapp/data');
      setInstance(data.instance);
      setMessages(data.messages || []);
      setSignLinks(data.sign_links || []);
      setSelfUpdates(data.self_updates || []);
      if (data.instance?.qr_code_base64) {
        renderQrFromPayload(data.instance.qr_code_base64);
      } else {
        setQrImage('');
      }
    } catch {
      showToast('تعذّر تحميل بيانات واتساب المدرسة.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-poll connection status every 3s while waiting for QR scan
  useEffect(() => {
    if (instance?.status !== 'connecting') return undefined;
    const interval = setInterval(async () => {
      try {
        const { data } = await axios.get('/principal/whatsapp/status');
        if (data.status === 'connected') {
          setQrImage('');
          showToast('تم ربط واتساب المدرسة بنجاح!');
          fetchData();
        }
      } catch {
        // ignore transient polling error
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [instance?.status, fetchData]);

  const handleConnectQr = async () => {
    setConnecting(true);
    try {
      const { data } = await axios.post('/principal/whatsapp/connect');
      showToast(data.message || 'تم توليد باركود الربط.', data.error ? 'error' : 'success');
      await renderQrFromPayload(data.qr_image || data.qr_text || '');
      fetchData();
    } catch {
      showToast('تعذّر توليد باركود الربط.', 'error');
    } finally {
      setConnecting(false);
    }
  };

  const handleRefreshStatus = async () => {
    try {
      const { data } = await axios.get('/principal/whatsapp/status');
      showToast(`حالة الاتصال الحالية: ${data.status_label || data.status}`);
      fetchData();
    } catch {
      showToast('تعذّر فحص الحالة.', 'error');
    }
  };

  const handleDisconnect = async () => {
    if (!(await confirmDialog('هل أنت متأكد من حذف الرقم المربوط وقطع اتصال واتساب المدرسة؟'))) return;
    try {
      const { data } = await axios.post('/principal/whatsapp/disconnect');
      showToast(data.message);
      setQrImage('');
      fetchData();
    } catch {
      showToast('تعذّر حذف الرقم.', 'error');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await axios.post('/principal/whatsapp/send', sendForm);
      showToast(data.message);
      setSendForm((prev) => ({ ...prev, recipient_phone: '', recipient_name: '' }));
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من رقم الجوال ونص الرسالة.', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleCreateSignLink = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/whatsapp/sign-links', signForm);
      showToast(data.message);
      setSignForm({
        title: 'إشعار مخالفة / مساءلة وإفادة إلكترونية',
        recipient_name: '',
        recipient_phone: '',
        document_summary: '',
        send_whatsapp: true,
      });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من حقول رابط التوقيع.', 'error');
    }
  };

  const handleCreateSelfUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/principal/whatsapp/self-updates', {
        ...updateForm,
        target_id: updateForm.target_id ? Number(updateForm.target_id) : null,
      });
      showToast(data.message);
      setUpdateForm({ target_type: 'student', target_id: '', target_name: '', target_phone: '', send_whatsapp: true });
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'تحقق من بيانات المستفيد.', 'error');
    }
  };

  const handleReviewUpdate = async (id, action) => {
    try {
      const { data } = await axios.post(`/principal/whatsapp/self-updates/${id}/${action}`);
      showToast(data.message);
      fetchData();
    } catch {
      showToast('تعذّر تنفيذ الإجراء.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5">
        <div>
          <h1 className="text-lg font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            ربط واتساب المدرسة (GOWA QR) والروابط الخارجية
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-1">
            {schoolName} — امسح باركود الواتساب لربط رقم المدرسة وإرسال الإشعارات وروابط التوقيع والتحديث الذاتي.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              gowaConfigured
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
            }`}
          >
            {gowaConfigured ? 'GOWA WhatsApp: متصل بالخادم' : 'وضع تجريبي (Sandbox)'}
          </span>
        </div>
      </div>

      {feedback && (
        <div className={`px-4 py-3 rounded-lg text-xs font-semibold border ${feedback.kind === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}`}>
          {feedback.text}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
        <div className="flex flex-wrap gap-2 px-5 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          {[
            { id: 'connect', label: 'ربط واتساب المدرسة (QR)', icon: QrCodeIcon },
            { id: 'send', label: 'إرسال إشعار فوري', icon: PaperAirplaneIcon },
            { id: 'sign', label: `روابط التوقيع والإفادة (${signLinks.length})`, icon: ClipboardDocumentCheckIcon },
            { id: 'updates', label: `بوابات التحديث الذاتي (${selfUpdates.length})`, icon: UserCircleIcon },
            { id: 'log', label: `سجل الرسائل (${messages.length})`, icon: ChatBubbleLeftRightIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition ${
                  activeTab === tab.id ? 'bg-[#1B5E4B] text-white' : 'text-[#4A5568] dark:text-[#9AA3AF] hover:bg-[#F3F5F7]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: QR Connection */}
        {activeTab === 'connect' && (
          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2">
                <SignalIcon className="w-5 h-5 text-[#1B5E4B]" />
                <span className="text-sm font-bold">حالة جلسة واتساب المدرسة ({instance?.instance_name || '—'})</span>
              </div>

              <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5A6577]">الحالة الحالية:</span>
                  <strong className={instance?.status === 'connected' ? 'text-emerald-600' : 'text-amber-600'}>
                    {instance?.status_label || 'غير متصل'}
                  </strong>
                </div>
                {instance?.status === 'connected' && instance?.phone_number && (
                  <div className="flex justify-between">
                    <span className="text-[#5A6577]">الرقم المربوط:</span>
                    <span className="font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]" dir="ltr">{instance.phone_number}</span>
                  </div>
                )}
                {instance?.connected_at && (
                  <div className="flex justify-between">
                    <span className="text-[#5A6577]">وقت الربط:</span>
                    <span className="font-mono">{instance.connected_at}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {instance?.status !== 'connected' ? (
                  <button
                    type="button"
                    onClick={handleConnectQr}
                    disabled={connecting}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold disabled:opacity-60"
                  >
                    <QrCodeIcon className="w-4 h-4" />
                    <span>{connecting ? 'جاري التوليد...' : 'توليد باركود الربط (QR)'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                  >
                    <XCircleIcon className="w-4 h-4" />
                    <span>حذف الرقم</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRefreshStatus}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-semibold"
                >
                  <ArrowPathIcon className="w-4 h-4 text-[#1B5E4B]" />
                  <span>تحديث الحالة</span>
                </button>
              </div>

              {instance?.status !== 'connected' && (
                <ol className="text-xs text-[#5A6577] dark:text-[#9AA3AF] space-y-1 list-decimal list-inside pt-2">
                  <li>افتح تطبيق <strong>واتساب</strong> على جوال المدرسة الرسمي.</li>
                  <li>اضغط القائمة ← <strong>الأجهزة المرتبطة (Linked Devices)</strong> ← <strong>ربط جهاز</strong>.</li>
                  <li>وجّه الكاميرا نحو الباركود الظاهر على الشاشة ثم اضغط «تحديث الحالة».</li>
                </ol>
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D4DAE2] dark:border-[#323840] p-6 bg-[#FAFBFC] dark:bg-[#14171A] min-h-[280px]">
              {instance?.status === 'connected' ? (
                <div className="text-center space-y-3">
                  <CheckCircleIcon className="w-16 h-16 text-emerald-600 mx-auto" />
                  <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">متصل بنجاح!</div>
                  {instance?.phone_number && (
                    <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 font-mono text-sm font-bold text-[#1B5E4B] dark:text-[#7AC7AE]" dir="ltr">
                      +{instance.phone_number.replace(/^\+/, '')}
                    </div>
                  )}
                  <div className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">رقم المدرسة جاهز لإرسال جميع الإشعارات وروابط التوقيع تلقائياً.</div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleDisconnect}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                    >
                      <XCircleIcon className="w-4 h-4" />
                      <span>حذف الرقم</span>
                    </button>
                  </div>
                </div>
              ) : qrImage ? (
                <div className="text-center space-y-3">
                  <img src={qrImage} alt="WhatsApp QR" className="w-56 h-56 rounded-xl border bg-white p-2 shadow-sm mx-auto" />
                  <div className="text-xs font-semibold text-[#1B5E4B]">امسح الباركود الآن عبر واتساب</div>
                </div>
              ) : (
                <div className="text-center space-y-2 text-[#5A6577]">
                  <QrCodeIcon className="w-14 h-14 mx-auto opacity-40" />
                  <div className="text-xs">اضغط «توليد باركود الربط (QR)» لإظهار رمز الربط الخاص بمدرستك.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Send Instant Notification */}
        {activeTab === 'send' && (
          <form onSubmit={handleSendMessage} className="p-6 max-w-2xl space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">اختيار سريع (طالب / ولي أمر)</label>
                <select
                  onChange={(e) => {
                    const st = students.find((s) => String(s.id) === e.target.value);
                    if (st) {
                      setSendForm((prev) => ({
                        ...prev,
                        recipient_name: st.name,
                        recipient_phone: st.parent_phone || prev.recipient_phone,
                        message_body: prev.message_body.replace('[الاسم]', st.name),
                      }));
                    }
                  }}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                >
                  <option value="">— اختر طالباً —</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.parent_phone || 'بدون رقم'})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">أو اختيار معلم / موظف</label>
                <select
                  onChange={(e) => {
                    const t = teachers.find((u) => String(u.id) === e.target.value);
                    if (t) {
                      setSendForm((prev) => ({
                        ...prev,
                        recipient_name: t.name,
                        recipient_phone: t.phone || prev.recipient_phone,
                        message_body: prev.message_body.replace('[الاسم]', t.name),
                      }));
                    }
                  }}
                  className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
                >
                  <option value="">— اختر معلماً —</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.phone || 'بدون رقم'})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">اسم المستلم</label>
                <input type="text" value={sendForm.recipient_name} onChange={(e) => setSendForm({ ...sendForm, recipient_name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">رقم الجوال (05xxxxxxxx) *</label>
                <input type="text" required value={sendForm.recipient_phone} onChange={(e) => setSendForm({ ...sendForm, recipient_phone: e.target.value })} placeholder="0551234567" className="w-full rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#14171A]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">نوع الإشعار / القالب</label>
              <select
                value={sendForm.message_type}
                onChange={(e) => setSendForm({
                  ...sendForm,
                  message_type: e.target.value,
                  message_body: MESSAGE_TEMPLATES[e.target.value] || sendForm.message_body,
                })}
                className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]"
              >
                {messageTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">نص الرسالة *</label>
              <textarea rows={4} required value={sendForm.message_body} onChange={(e) => setSendForm({ ...sendForm, message_body: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#14171A]" />
            </div>

            <button type="submit" disabled={sending} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
              <PaperAirplaneIcon className="w-4 h-4" />
              <span>{sending ? 'جاري الإرسال...' : 'إرسال عبر واتساب المدرسة'}</span>
            </button>
          </form>
        )}

        {/* Tab 3: External Signature Links */}
        {activeTab === 'sign' && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleCreateSignLink} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] space-y-3">
              <h3 className="text-xs font-bold text-[#1B5E4B]">إنشاء وإرسال رابط إفادة وتوقيع إلكتروني (بدون تسجيل دخول)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" required placeholder="عنوان الاستمارة / المخالفة *" value={signForm.title} onChange={(e) => setSignForm({ ...signForm, title: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" required placeholder="اسم ولي الأمر / المعلم *" value={signForm.recipient_name} onChange={(e) => setSignForm({ ...signForm, recipient_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" required placeholder="رقم الجوال (05xxxxxxxx) *" value={signForm.recipient_phone} onChange={(e) => setSignForm({ ...signForm, recipient_phone: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#1C2024]" />
              </div>
              <textarea rows={2} placeholder="ملخص الاستمارة أو المخالفة المعروض للمستفيد..." value={signForm.document_summary} onChange={(e) => setSignForm({ ...signForm, document_summary: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
                <LinkIcon className="w-4 h-4" />
                <span>توليد الرابط وإرساله بالواتساب</span>
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] border-y text-[#5A6577]">
                    <th className="py-2 px-3">العنوان</th>
                    <th className="py-2 px-3">المستفيد</th>
                    <th className="py-2 px-3">الرابط</th>
                    <th className="py-2 px-3">حالة التوقيع</th>
                    <th className="py-2 px-3">الإفادة</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {signLinks.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2 px-3 font-bold">{s.title}</td>
                      <td className="py-2 px-3">{s.recipient_name} ({s.recipient_phone})</td>
                      <td className="py-2 px-3">
                        <a href={s.url} target="_blank" rel="noreferrer" className="text-[#1B5E4B] font-bold hover:underline">
                          فتح صفحة التوقيع
                        </a>
                      </td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${s.has_signature ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {s.has_signature ? `تم التوقيع (${s.signed_at})` : 'بانتظار التوقيع'}
                        </span>
                      </td>
                      <td className="py-2 px-3 max-w-xs truncate">{s.statement_text || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Self-Update Portals */}
        {activeTab === 'updates' && (
          <div className="p-5 space-y-5">
            <form onSubmit={handleCreateSelfUpdate} className="rounded-xl border p-4 bg-[#FAFBFC] dark:bg-[#14171A] space-y-3">
              <h3 className="text-xs font-bold text-[#1B5E4B]">إرسال رابط تحديث بيانات ذاتي (معلم / طالب) مع مراجعة الإدارة</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select value={updateForm.target_type} onChange={(e) => setUpdateForm({ ...updateForm, target_type: e.target.value, target_id: '' })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]">
                  {targetTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <select
                  value={updateForm.target_id}
                  onChange={(e) => {
                    const list = updateForm.target_type === 'teacher' ? teachers : students;
                    const found = list.find((x) => String(x.id) === e.target.value);
                    if (found) {
                      setUpdateForm((prev) => ({
                        ...prev,
                        target_id: String(found.id),
                        target_name: found.name,
                        target_phone: found.phone || found.parent_phone || prev.target_phone,
                      }));
                    }
                  }}
                  className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
                >
                  <option value="">— اختيار من السجل —</option>
                  {(updateForm.target_type === 'teacher' ? teachers : students).map((x) => (
                    <option key={x.id} value={x.id}>{x.name}</option>
                  ))}
                </select>
                <input type="text" required placeholder="الاسم *" value={updateForm.target_name} onChange={(e) => setUpdateForm({ ...updateForm, target_name: e.target.value })} className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]" />
                <input type="text" required placeholder="رقم الجوال *" value={updateForm.target_phone} onChange={(e) => setUpdateForm({ ...updateForm, target_phone: e.target.value })} className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#1C2024]" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#1B5E4B] text-white text-xs font-bold">
                توليد وإرسال رابط التحديث الذاتي
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F7F9FB] border-y text-[#5A6577]">
                    <th className="py-2 px-3">الفئة</th>
                    <th className="py-2 px-3">الاسم</th>
                    <th className="py-2 px-3">الرابط</th>
                    <th className="py-2 px-3">الحالة</th>
                    <th className="py-2 px-3 text-center">قرار الإدارة</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {selfUpdates.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 px-3">{r.target_type_label}</td>
                      <td className="py-2 px-3 font-bold">{r.target_name}</td>
                      <td className="py-2 px-3">
                        <a href={r.url} target="_blank" rel="noreferrer" className="text-[#1B5E4B] font-bold hover:underline">فتح البوابة</a>
                      </td>
                      <td className="py-2 px-3 font-semibold">{r.status_label}</td>
                      <td className="py-2 px-3 text-center">
                        {r.status === 'submitted' ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => handleReviewUpdate(r.id, 'approve')} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold">اعتماد وتحديث</button>
                            <button type="button" onClick={() => handleReviewUpdate(r.id, 'reject')} className="px-2.5 py-1 rounded bg-rose-600 text-white text-[11px] font-bold">رفض</button>
                          </div>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Message Log */}
        {activeTab === 'log' && (
          <div className="p-5 overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="bg-[#F7F9FB] border-y text-[#5A6577]">
                  <th className="py-2 px-3">المستلم</th>
                  <th className="py-2 px-3">النوع</th>
                  <th className="py-2 px-3">الرسالة</th>
                  <th className="py-2 px-3">الحالة</th>
                  <th className="py-2 px-3">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={5} className="py-6 text-center text-[#5A6577]">جاري التحميل...</td></tr>
                ) : messages.length === 0 ? (
                  <tr><td colSpan={5} className="py-6 text-center text-[#5A6577]">لا توجد رسائل مسجلة بعد.</td></tr>
                ) : (
                  messages.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2 px-3">
                        <div className="font-bold">{m.recipient_name || '—'}</div>
                        <div className="font-mono text-[11px] text-[#5A6577]">{m.recipient_phone}</div>
                      </td>
                      <td className="py-2 px-3">{m.message_type_label}</td>
                      <td className="py-2 px-3 max-w-md whitespace-pre-line">{m.message_body}</td>
                      <td className="py-2 px-3 font-bold">{m.status_label}</td>
                      <td className="py-2 px-3 tabular-nums text-[#5A6577]">{m.created_at}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
