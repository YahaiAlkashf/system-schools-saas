import { formatFileSize } from './circularsData';

export default function CircularPreviewModal({ item, onClose }) {
  if (!item) return null;

  const hasText = Boolean(item.content && item.content.trim());
  const attachments = item.attachments || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold">
                {item.category}
              </span>
              {item.referenceNumber && (
                <span className="text-[11px] font-mono text-[#5A6577] dark:text-[#9AA3AF]">
                  رقم: {item.referenceNumber}
                </span>
              )}
              {item.issueDate && (
                <span className="text-[11px] font-mono text-[#5A6577] dark:text-[#9AA3AF]">
                  التاريخ: {item.issueDate}
                </span>
              )}
            </div>
            <h3 className="font-bold text-base text-[#1A202C] dark:text-[#ECEFF4]">
              {item.title}
            </h3>
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
              الفئة المستهدفة: <strong className="text-[#1A202C] dark:text-[#ECEFF4]">{item.targetAudience || '—'}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-[#8A94A6] hover:text-[#1A202C] dark:hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {hasText && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">نص التعميم</h4>
              <div className="p-4 rounded-lg bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] text-xs leading-7 text-[#1A202C] dark:text-[#ECEFF4] whitespace-pre-line">
                {item.content}
              </div>
            </div>
          )}

          {attachments.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                الملفات المرفقة ({attachments.length})
              </h4>
              <div className="space-y-2">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-[20px] text-[#1B5E4B] dark:text-[#7AC7AE]">
                        description
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                          {att.name}
                        </p>
                        <p className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]" dir="ltr">
                          {formatFileSize(att.size)}
                        </p>
                      </div>
                    </div>

                    {att.url ? (
                      <a
                        href={att.url}
                        download={att.name}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold shrink-0"
                      >
                        <span className="material-symbols-outlined text-[15px]">download</span>
                        <span>تحميل</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-[#8A94A6] shrink-0">ملف تجريبي</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!hasText && attachments.length === 0 && (
            <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] text-center py-6">
              لا يوجد نص أو مرفقات لهذا التعميم.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
