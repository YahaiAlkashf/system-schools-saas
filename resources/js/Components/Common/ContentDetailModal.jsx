import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckIcon,
  ClipboardDocumentIcon,
  EyeIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export default function ContentDetailModal({
  open,
  onClose,
  title = 'التفاصيل',
  subtitle = '',
  content = '',
  metadata = [],
  badge = null,
  copyable = true,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const textValue = typeof content === 'string' ? content : String(content ?? '');
  const visibleMeta = Array.isArray(metadata)
    ? metadata.filter((item) => item && item.value !== null && item.value !== undefined && String(item.value).trim() !== '')
    : [];

  const handleCopy = async () => {
    if (!textValue) return;
    try {
      await navigator.clipboard.writeText(textValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#171A1E] shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                {title}
              </h3>
              {badge}
            </div>
            {subtitle && (
              <p className="text-[11.5px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg text-[#5A6577] hover:text-[#1A202C] dark:text-[#9AA3AF] dark:hover:text-white hover:bg-[#E2E6EC]/60 dark:hover:bg-[#2B3036] transition shrink-0"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {visibleMeta.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {visibleMeta.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] px-3 py-2"
                >
                  <div className="text-[10.5px] font-semibold text-[#5A6577] dark:text-[#9AA3AF]">
                    {item.label}
                  </div>
                  <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4] mt-0.5 break-words">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] p-4">
            <div className="text-xs sm:text-[13px] leading-relaxed text-[#1A202C] dark:text-[#ECEFF4] whitespace-pre-wrap break-words">
              {textValue || 'لا يوجد نص لعرضه.'}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#171A1E] shrink-0">
          {copyable && textValue ? (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-[#1A202C] dark:text-[#ECEFF4] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-xs font-bold transition"
            >
              {copied ? (
                <>
                  <CheckIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">تم النسخ</span>
                </>
              ) : (
                <>
                  <ClipboardDocumentIcon className="w-4 h-4" />
                  <span>نسخ النص</span>
                </>
              )}
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#144839] text-white text-xs font-bold transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function ContentModalButton({
  label = 'عرض التفاصيل',
  title,
  subtitle = '',
  content = '',
  metadata = [],
  badge = null,
  emptyText = '—',
  copyable = true,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const hasContent = content !== null && content !== undefined && String(content).trim() !== '';

  if (!hasContent) {
    return <span className="text-[#9AA3AF] text-xs">{emptyText}</span>;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#1B5E4B]/25 bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] dark:hover:bg-[#274239] text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${className}`}
      >
        <EyeIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>

      <ContentDetailModal
        open={open}
        onClose={() => setOpen(false)}
        title={title || label}
        subtitle={subtitle}
        content={content}
        metadata={metadata}
        badge={badge}
        copyable={copyable}
      />
    </>
  );
}
