import { useEffect } from 'react';
import {
  ExclamationTriangleIcon,
  QuestionMarkCircleIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export default function ConfirmModal({
  open,
  title = 'تأكيد الإجراء',
  message = 'هل أنت متأكد من المتابعة؟',
  confirmText = 'تأكيد',
  cancelText = 'إلغاء',
  variant = 'danger', // 'danger' | 'warning' | 'primary'
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const isDanger = variant === 'danger';
  const isWarning = variant === 'warning';

  const Icon = isDanger
    ? TrashIcon
    : isWarning
      ? ExclamationTriangleIcon
      : QuestionMarkCircleIcon;

  const iconBoxClass = isDanger
    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
    : isWarning
      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
      : 'bg-emerald-50 dark:bg-emerald-950/40 text-[#1B5E4B] dark:text-[#7AC7AE] border-emerald-200 dark:border-emerald-800';

  const confirmBtnClass = isDanger
    ? 'bg-rose-600 hover:bg-rose-700 text-white'
    : isWarning
      ? 'bg-amber-600 hover:bg-amber-700 text-white'
      : 'bg-[#1B5E4B] hover:bg-[#154A3B] text-white';

  const dir = typeof document !== 'undefined' ? document.documentElement.dir || 'rtl' : 'rtl';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-[1px] p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-2xl overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${iconBoxClass}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                {title}
              </h3>
              <p className="mt-1 text-xs text-[#5A6577] dark:text-[#9AA3AF] leading-relaxed whitespace-pre-wrap">
                {message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded-md text-[#7A869A] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] cursor-pointer"
            aria-label={cancelText}
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 bg-[#F7F8FA] dark:bg-[#14171A] border-t border-[#E2E6EC] dark:border-[#2B3036]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#F3F5F7] text-xs font-bold cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            autoFocus
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
