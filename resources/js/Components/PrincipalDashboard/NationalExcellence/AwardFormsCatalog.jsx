export default function AwardFormsCatalog({ forms = [] }) {
  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl p-5 space-y-3">
      <div>
        <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
          دليل النماذج الرسمية الـ 18 لبرنامج التميز والتحكيم السري (MID-J01 — MID-J18)
        </h2>
        <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
          الحوكمة الكاملة لدورة الترشح، التشفير السري، كشف اختلاف المحكمين (15 نقطة)، الاعتراض الإلكتروني، واعتماد النتائج.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {forms.map((f) => (
          <div key={f.code} className="p-2.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F8FAFC] dark:bg-[#14171A] flex items-start gap-2 text-xs">
            <span className="px-1.5 py-0.5 rounded bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] font-mono text-[10px] font-bold shrink-0">
              {f.code}
            </span>
            <span className="text-[#374151] dark:text-[#D1D5DB]">{f.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
