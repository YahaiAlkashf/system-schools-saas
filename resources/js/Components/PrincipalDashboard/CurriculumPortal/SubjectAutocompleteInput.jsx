import { useMemo, useState } from 'react';

export default function SubjectAutocompleteInput({
  value,
  onChange,
  subjects = [],
  required = false,
  placeholder,
}) {
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.code && s.code.toLowerCase().includes(q))
    );
  }, [subjects, value]);

  return (
    <div className="relative">
      <input
        type="text"
        required={required}
        autoComplete="off"
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={
          placeholder ||
          (subjects.length > 0 ? 'اكتب أو اختر من المواد المقررة...' : 'اكتب اسم المقرر...')
        }
        className="w-full rounded-lg border border-[#D4DAE2] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs px-3 py-2"
      />
      {open && suggestions.length > 0 && (
        <div className="absolute z-20 mt-1 w-full max-h-44 overflow-y-auto rounded-lg border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] shadow-lg divide-y divide-[#F0F2F5] dark:divide-[#252A30]">
          {suggestions.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(sub.name);
                setOpen(false);
              }}
              className="w-full px-3 py-2 text-right text-xs hover:bg-[#EEF5F2] dark:hover:bg-[#1F332C] flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{sub.name}</span>
              {sub.code && (
                <span className="text-[10px] font-mono text-[#5A6577] dark:text-[#9AA3AF]">{sub.code}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
