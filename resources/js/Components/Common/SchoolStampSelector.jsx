import { BuildingLibraryIcon } from '@heroicons/react/24/outline';

export default function SchoolStampSelector({
  schoolOptions = [],
  selectedKey = 'primary',
  onChange,
  label = 'المدرسة والختم:',
  compact = false,
  className = '',
}) {
  if (!Array.isArray(schoolOptions) || schoolOptions.length <= 1) {
    return null;
  }

  return (
    <div
      className={`no-print print:hidden flex flex-wrap items-center gap-2 ${
        compact ? '' : 'px-3 py-2 rounded-lg bg-[#EEF5F2]/80 dark:bg-[#1F332C]/60 border border-[#C6DED4] dark:border-[#2C4B40]'
      } ${className}`}
    >
      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1B5E4B] dark:text-[#7AC7AE] shrink-0">
        <BuildingLibraryIcon className="w-4 h-4" />
        <span>{label}</span>
      </div>
      <select
        value={selectedKey}
        onChange={(e) => {
          const key = e.target.value;
          const found = schoolOptions.find((opt) => opt.key === key) || schoolOptions[0];
          onChange?.(key, found);
        }}
        className="flex-1 min-w-[180px] rounded-md border border-[#C6DED4] dark:border-[#323840] bg-white dark:bg-[#14171A] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#1B5E4B]"
      >
        {schoolOptions.map((opt) => (
          <option key={opt.key} value={opt.key}>
            {opt.name}
            {opt.ministry_code ? ` (${opt.ministry_code})` : ''}
            {opt.has_stamp ? ' — ✓ ختم جاهز' : ' — بدون ختم'}
          </option>
        ))}
      </select>
    </div>
  );
}
