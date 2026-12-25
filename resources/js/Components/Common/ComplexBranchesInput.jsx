import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

export default function ComplexBranchesInput({
  isComplex = false,
  onToggleComplex,
  branches = [],
  onChangeBranches,
  idPrefix = 'school',
}) {
  const handleToggle = (checked) => {
    onToggleComplex?.(checked);
    if (checked && branches.length === 0) {
      onChangeBranches?.([{ name: '', ministry_code: '' }]);
    }
  };

  const addRow = () => {
    onChangeBranches?.([...branches, { name: '', ministry_code: '' }]);
  };

  const updateRow = (index, field, value) => {
    onChangeBranches?.(
      branches.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const removeRow = (index) => {
    onChangeBranches?.(branches.filter((_, idx) => idx !== index));
  };

  return (
    <div className="rounded-xl border border-[#D4DAE2] dark:border-[#323840] bg-[#F7F9FB] dark:bg-[#14171A] p-3.5 space-y-3">
      <label
        htmlFor={`${idPrefix}_is_complex`}
        className="flex items-center gap-2.5 cursor-pointer select-none"
      >
        <input
          id={`${idPrefix}_is_complex`}
          type="checkbox"
          checked={Boolean(isComplex)}
          onChange={(e) => handleToggle(e.target.checked)}
          className="w-4 h-4 rounded border-slate-300 text-[#1B5E4B] focus:ring-[#1B5E4B] cursor-pointer"
        />
        <div>
          <span className="text-xs font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            مجمع مدارس (أكثر من مدرسة داخل نفس الحساب)
          </span>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            فعّل هذا الخيار لإضافة أسماء المدارس الفرعية التابعة للمجمع مع الرقم الوزاري لكل مدرسة.
          </p>
        </div>
      </label>

      {isComplex && (
        <div className="space-y-2.5 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
              المدارس الإضافية داخل المجمع ({branches.length})
            </span>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] hover:bg-[#DCECE5] text-[11px] font-bold cursor-pointer"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>إضافة مدرسة للمجمع</span>
            </button>
          </div>

          {branches.length === 0 ? (
            <p className="text-[11px] text-[#7A869A] text-center py-2">
              اضغط «إضافة مدرسة للمجمع» لإدخال أسماء المدارس الإضافية وأرقامها الوزارية.
            </p>
          ) : (
            <div className="space-y-2">
              {branches.map((branch, idx) => (
                <div
                  key={branch.id ?? idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white dark:bg-[#1C2024] p-2 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036]"
                >
                  <div className="sm:col-span-7">
                    <input
                      type="text"
                      value={branch.name || ''}
                      onChange={(e) => updateRow(idx, 'name', e.target.value)}
                      placeholder={`اسم المدرسة الإضافية ${idx + 1} (مثال: ثانوية المجمع)`}
                      className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F9FAFB] dark:bg-[#14171A] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      dir="ltr"
                      value={branch.ministry_code || ''}
                      onChange={(e) => updateRow(idx, 'ministry_code', e.target.value)}
                      placeholder="الرقم الوزاري"
                      className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-[#F9FAFB] dark:bg-[#14171A] px-2.5 py-1.5 text-xs font-mono text-right"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      title="حذف"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
