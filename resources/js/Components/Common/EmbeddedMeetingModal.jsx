import { useEffect, useMemo, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import {
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
  ArrowTopRightOnSquareIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentIcon,
  ExclamationTriangleIcon,
  VideoCameraIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { loadJitsiExternalApi, parseMeetingUrl } from '../../utils/jitsi';

export default function EmbeddedMeetingModal({
  open = false,
  url = '',
  title = 'غرفة الاجتماع المباشر',
  subtitle = '',
  onParticipantJoin,
  onClose,
}) {
  const { props } = usePage();
  const authUser = props?.auth?.user;
  const configuredJitsiDomain = props?.jitsi?.domain || 'meet.jit.si';

  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [jitsiState, setJitsiState] = useState('idle'); // idle | loading | ready | fallback
  const [autoRecordedCount, setAutoRecordedCount] = useState(0);
  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const reportedNamesRef = useRef(new Set());
  const onParticipantJoinRef = useRef(onParticipantJoin);

  useEffect(() => {
    onParticipantJoinRef.current = onParticipantJoin;
  }, [onParticipantJoin]);

  const info = useMemo(
    () => parseMeetingUrl(url, configuredJitsiDomain),
    [url, configuredJitsiDomain]
  );

  useEffect(() => {
    if (!open || !info.isJitsi || !info.jitsiDomain || !info.jitsiRoomName) {
      setJitsiState('idle');
      return undefined;
    }

    let cancelled = false;
    reportedNamesRef.current = new Set();
    setAutoRecordedCount(0);
    setJitsiState('loading');

    const reportJoin = ({ displayName, isSelf = false, userId = null }) => {
      const cleaned = String(displayName || '').trim();
      const lower = cleaned.toLowerCase();
      if (!cleaned || lower === 'fellow jitster' || lower === 'me') return;
      if (reportedNamesRef.current.has(lower)) return;
      reportedNamesRef.current.add(lower);

      if (typeof onParticipantJoinRef.current === 'function') {
        Promise.resolve(onParticipantJoinRef.current({ displayName: cleaned, isSelf, userId }))
          .then((result) => {
            if (!cancelled && result?.recorded) {
              setAutoRecordedCount((c) => c + 1);
            }
          })
          .catch(() => {
            // Allow retry if network call failed
            reportedNamesRef.current.delete(lower);
          });
      }
    };

    loadJitsiExternalApi(info.jitsiDomain)
      .then((JitsiMeetExternalAPI) => {
        if (cancelled || !jitsiContainerRef.current) return;

        // Clear previous node contents before mounting
        jitsiContainerRef.current.innerHTML = '';

        const api = new JitsiMeetExternalAPI(info.jitsiDomain, {
          roomName: info.jitsiRoomName,
          parentNode: jitsiContainerRef.current,
          width: '100%',
          height: '100%',
          lang: 'ar',
          userInfo: {
            displayName: authUser?.name || 'مشارك',
            email: authUser?.email || '',
          },
          configOverwrite: {
            prejoinPageEnabled: false,
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            disableDeepLinking: true,
            enableWelcomePage: false,
            defaultLanguage: 'ar',
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            MOBILE_APP_PROMO: false,
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
          },
        });

        jitsiApiRef.current = api;
        setJitsiState('ready');

        api.addListener('videoConferenceJoined', (event) => {
          reportJoin({
            displayName: event?.displayName || authUser?.name || '',
            isSelf: true,
            userId: authUser?.id || null,
          });
        });

        api.addListener('participantJoined', (event) => {
          reportJoin({
            displayName: event?.displayName || '',
            isSelf: false,
            userId: null,
          });
        });

        api.addListener('displayNameChange', (event) => {
          reportJoin({
            displayName: event?.displayname || event?.displayName || '',
            isSelf: false,
            userId: null,
          });
        });

        api.addListener('readyToClose', () => {
          if (onClose) onClose();
        });
      })
      .catch(() => {
        if (!cancelled) {
          // Graceful fallback to direct iframe if external_api.js couldn't load
          setJitsiState('fallback');
        }
      });

    return () => {
      cancelled = true;
      if (jitsiApiRef.current) {
        try {
          jitsiApiRef.current.dispose();
        } catch {
          // ignore dispose errors
        }
        jitsiApiRef.current = null;
      }
    };
  }, [open, info.isJitsi, info.jitsiDomain, info.jitsiRoomName, authUser?.id, authUser?.name, authUser?.email]);

  if (!open || !info.embedUrl) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(info.originalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleOpenPopup = () => {
    const width = Math.min(1200, window.screen.availWidth - 80);
    const height = Math.min(800, window.screen.availHeight - 80);
    const left = Math.max(0, Math.round((window.screen.availWidth - width) / 2));
    const top = Math.max(0, Math.round((window.screen.availHeight - height) / 2));
    window.open(
      info.originalUrl,
      'school_meeting_popup',
      `width=${width},height=${height},left=${left},top=${top},noopener,noreferrer`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-4 print:hidden"
      dir="rtl"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`flex flex-col rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-2xl overflow-hidden transition-all ${
          expanded ? 'w-full h-[96vh]' : 'w-full max-w-6xl h-[88vh]'
        }`}
      >
        {/* Top Control Bar */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#1B5E4B] text-white flex items-center justify-center shrink-0">
              <VideoCameraIcon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                  {title}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-[#1B5E4B] dark:text-[#7AC7AE] text-[10px] font-bold shrink-0">
                  {info.provider}
                </span>
                {info.isJitsi && typeof onParticipantJoin === 'function' && (
                  <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-900/30 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-[10px] font-bold shrink-0">
                    {autoRecordedCount > 0
                      ? `رصد تلقائي (${autoRecordedCount} جديد)`
                      : 'رصد الحضور تلقائياً مفعل'}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] hover:bg-[#F3F5F7] text-[11px] font-bold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
            >
              {copied ? (
                <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <ClipboardDocumentIcon className="w-3.5 h-3.5" />
              )}
              <span>{copied ? 'تم النسخ' : 'نسخ رابط الدعوة'}</span>
            </button>

            <a
              href={info.originalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-[11px] font-bold"
            >
              <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
              <span>فتح في نافذة جديدة</span>
            </a>

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="p-1.5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#1C2024] hover:bg-[#F3F5F7] text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
              title={expanded ? 'تصغير النافذة' : 'ملء الشاشة'}
            >
              {expanded ? (
                <ArrowsPointingInIcon className="w-4 h-4" />
              ) : (
                <ArrowsPointingOutIcon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 cursor-pointer"
              title="إغلاق"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Meeting Stage */}
        <div className="flex-1 bg-[#0F1419] relative overflow-hidden">
          {info.blocksIframe ? (
            /* External providers that block iframe embedding (Google Meet / Zoom / Teams) */
            <div className="w-full h-full flex items-center justify-center p-6 bg-[#F7F8FA] dark:bg-[#14171A]">
              <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] p-6 text-center space-y-4 shadow-sm">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center">
                  <ExclamationTriangleIcon className="w-7 h-7 text-amber-600" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                    خوادم {info.provider} تمنع التشغيل داخل إطار (iframe)
                  </h4>
                  <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] leading-relaxed">
                    لأسباب أمنية من طرف {info.provider} لا يمكن عرض المكالمة داخل الصفحة مباشرة. يمكنك فتح الاجتماع في نافذة منبثقة مع إبقاء المنصة مفتوحة، أو استخدام <strong>غرفة المنصة الداخلية (Jitsi)</strong> للتشغيل المباشر داخل المنصة.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleOpenPopup}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold cursor-pointer"
                  >
                    <VideoCameraIcon className="w-4 h-4" />
                    <span>فتح الاجتماع في نافذة منبثقة</span>
                  </button>
                  <a
                    href={info.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] hover:bg-[#F3F5F7] text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]"
                  >
                    <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                    <span>فتح في تبويب جديد</span>
                  </a>
                </div>
              </div>
            </div>
          ) : info.isJitsi && jitsiState !== 'fallback' ? (
            /* Native Jitsi Meet External API Embed */
            <div className="w-full h-full relative">
              {jitsiState === 'loading' && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0F1419] text-white">
                  <div className="w-9 h-9 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                  <p className="text-xs font-semibold text-slate-300">
                    جاري تجهيز قاعة الاجتماع الداخلية ({info.jitsiDomain})...
                  </p>
                </div>
              )}
              <div ref={jitsiContainerRef} className="w-full h-full" />
            </div>
          ) : (
            /* Direct Iframe Embed (Jitsi fallback or other embeddable URLs) */
            <iframe
              key={info.embedUrl}
              src={info.embedUrl}
              title={title}
              allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write; speaker-selection"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
            />
          )}
        </div>
      </div>
    </div>
  );
}
