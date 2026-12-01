export default function AccountSearchBar({
  value,
  onChange,
  placeholder = 'البحث بالاسم، البريد الإلكتروني، أو رقم الهاتف...',
}) {
  return (
    <div className="relative w-full">
      <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-[20px] pointer-events-none">
        search
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-[#2B3036] rounded-xl pr-12 pl-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1B5E4B]/60 focus:ring-1 focus:ring-[#1B5E4B]/40 transition-colors shadow-xs"
        placeholder={placeholder}
      />
    </div>
  );
}
