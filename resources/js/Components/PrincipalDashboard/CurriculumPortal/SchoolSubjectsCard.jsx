import { useState } from 'react';
import { FolderPlusIcon, PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function SchoolSubjectsCard({ subjects = [], onAddSubject, onDeleteSubject }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      const ok = await onAddSubject({ name: trimmed, code: code.trim() || null });
      if (ok) {
        setName('');
        setCode('');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-4 print:hidden">
      <div className="flex items-center gap-2">
        <FolderPlusIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
        <div>
          <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            المواد المقررة بالمدرسة ({subjects.length})
          </h2>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            أضف المواد الدراسية الفعلية لمدرستك لتظهر تلقائياً كاقتراحات عند إنشاء الخطط الفصلية وكحقائب في بنك الأسئلة.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2.5">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="اسم المادة المقررة (مثال: الرياضيات، الكيمياء، لغتي...)"
          className="flex-1 min-w-[220px] rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
        />
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="رمز المادة (اختياري)"
          className="w-40 rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>{saving ? 'جاري الإضافة...' : 'إضافة مادة'}</span>
        </button>
      </form>

      {subjects.length === 0 ? (
        <div className="text-xs text-[#5A6577] dark:text-[#9AA3AF] bg-[#F8FAFC] dark:bg-[#14171A] border border-dashed border-[#D4DAE2] dark:border-[#2B3036] rounded-lg p-3.5 text-center">
          لم تتم إضافة مواد مقررة بعد. أضف مواد مدرستك من النموذج أعلاه ليتم اقتراحها تلقائياً في الخطط والاختبارات.
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {subjects.map((sub) => (
            <div
              key={sub.id}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#CBE5DA] dark:border-[#2D8A6E]/50 text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]"
            >
              <span>{sub.name}</span>
              {sub.code && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/70 dark:bg-[#14171A]/60 text-[#4A5568] dark:text-[#CBD5E1]">
                  {sub.code}
                </span>
              )}
              <button
                type="button"
                onClick={() => onDeleteSubject(sub)}
                title="حذف المادة"
                className="text-rose-600 hover:text-rose-800 dark:text-rose-400 cursor-pointer"
              >
                <XMarkIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
