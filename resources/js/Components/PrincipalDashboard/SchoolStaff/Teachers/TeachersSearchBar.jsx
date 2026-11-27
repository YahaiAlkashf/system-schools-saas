export default function TeachersSearchBar({ value, onChange }) {
  return (
    <div className="relative w-full">
      <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A94A6] text-[19px] pointer-events-none">
        search
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="البحث باسم المعلم، المادة الدراسية، البريد الإلكتروني، أو رقم الجوال..."
        className="w-full bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg pr-10 pl-4 py-2.5 text-xs text-[#1A202C] dark:text-[#ECEFF4] placeholder-[#8A94A6] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E] transition-colors"
      />
    </div>
  );
}
