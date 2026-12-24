import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { FolderIcon, FolderPlusIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function SubjectBagsBar({
  subjectBags = [],
  totalQuestionsCount = 0,
  filteredCount = 0,
  selectedSubject = '',
  onSelectSubject,
  onAddSubjectBag,
  onAddQuestionForSubject,
}) {
  const [showNewInput, setShowNewInput] = useState(false);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      const ok = await onAddSubjectBag(trimmed);
      if (ok) {
        setNewName('');
        setShowNewInput(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FolderIcon className="w-4 h-4 text-[#1B5E4B] dark:text-[#7AC7AE]" />
          <h2 className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
            حقائب المواد الدراسية (تصنيف بنك الأسئلة)
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowNewInput((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-[#1B5E4B] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] text-[11px] font-bold cursor-pointer"
        >
          <FolderPlusIcon className="w-3.5 h-3.5" />
          <span>إضافة حقيبة مادة جديدة</span>
        </button>
      </div>

      {showNewInput && (
        <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2 pt-1">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="اكتب اسم المادة (مثال: الحاسب الآلي، التوحيد، علم البيئة...)"
            className="flex-1 min-w-[220px] rounded-lg border border-[#D4DAE2] dark:border-[#2B3036] px-3 py-1.5 text-xs bg-white dark:bg-[#1C2024]"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-3 py-1.5 rounded-lg bg-[#1B5E4B] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ الحقيبة'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowNewInput(false);
              setNewName('');
            }}
            className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer"
          >
            إلغاء
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectSubject('')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            selectedSubject === ''
              ? 'bg-[#1B5E4B] text-white shadow-sm'
              : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#CBD5E1] hover:border-[#1B5E4B]'
          }`}
        >
          <span>كل المواد</span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
              selectedSubject === '' ? 'bg-white/20 text-white' : 'bg-[#EEF5F2] dark:bg-[#252A30] text-[#1B5E4B] dark:text-[#7AC7AE]'
            }`}
          >
            {totalQuestionsCount}
          </span>
        </button>

        {subjectBags.length === 0 && (
          <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            لا توجد مواد مضافة بعد — أضفها من الزر أعلاه أو من{' '}
            <Link
              href="/principal/curriculum-portal"
              className="font-bold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline"
            >
              بوابة المناهج والخطط
            </Link>
            .
          </span>
        )}

        {subjectBags.map((bag) => {
          const isActive = selectedSubject === bag.name;
          return (
            <button
              key={bag.name}
              type="button"
              onClick={() => onSelectSubject(bag.name)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                isActive
                  ? 'bg-[#1B5E4B] text-white shadow-sm'
                  : 'bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] text-[#4A5568] dark:text-[#CBD5E1] hover:border-[#1B5E4B]'
              }`}
            >
              <span>{bag.name}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#EEF5F2] dark:bg-[#252A30] text-[#1B5E4B] dark:text-[#7AC7AE]'
                }`}
              >
                {bag.questions_count}
              </span>
            </button>
          );
        })}
      </div>

      {selectedSubject && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="text-xs text-[#4A5568] dark:text-[#CBD5E1]">
            أنت تستعرض حالياً حقيبة مادة: <strong className="text-[#1B5E4B] dark:text-[#7AC7AE]">{selectedSubject}</strong> ({filteredCount} سؤال)
          </div>
          <button
            type="button"
            onClick={() => onAddQuestionForSubject(selectedSubject)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>إضافة سؤال في حقيبة {selectedSubject}</span>
          </button>
        </div>
      )}
    </div>
  );
}
