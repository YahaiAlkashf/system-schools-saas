import { DocumentDuplicateIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function RadioLibraryTab({
  templates = [],
  onOpenNewTemplate,
  onUseTemplate,
  onDeleteTemplate,
}) {
  return (
    <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] p-4">
        <div>
          <h2 className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            مكتبة نصوص الإذاعة المدرسية الجاهزة ({templates.length})
          </h2>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            أضف نصوصاً جديدة مباشرة لمكتبة مدرستك، أو احفظ أي إذاعة من جدول الإذاعات لإعادة استخدامها لاحقاً.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewTemplate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>إضافة إذاعة للمكتبة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#FAFBFC] dark:bg-[#14171A] p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]">
                    {tpl.theme_category_label}
                  </span>
                  {tpl.is_custom && (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                      مكتبة المدرسة
                    </span>
                  )}
                </div>
                {tpl.is_custom && tpl.template_id && (
                  <button
                    type="button"
                    onClick={() => onDeleteTemplate(tpl)}
                    title="حذف من المكتبة"
                    className="p-1 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 cursor-pointer"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                )}
              </div>

              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{tpl.title}</h3>
              <ul className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] space-y-1 list-disc list-inside">
                {(tpl.segments || []).map((s, i) => (
                  <li key={i}>{s.title}</li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onUseTemplate(tpl)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold transition cursor-pointer"
            >
              <DocumentDuplicateIcon className="w-4 h-4" />
              <span>اعتماد وجدولة هذه الإذاعة</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
