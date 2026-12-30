export default function ComplianceMatrixGrid({ matrix = [] }) {
  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
        <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
          مصفوفة التوافق والحدود التنظيمية الـ 12 (Guardrails Matrix)
        </h2>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
          توضيح الحدود الفاصلة بين الأنظمة الحكومية المعتمدة ودور منصة مِدراك التنظيمي المساند.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-[#F8FAFC] dark:bg-[#14171A] text-[#4A5568] dark:text-[#9AA3AF] border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <tr>
              <th className="py-3 px-4 font-bold w-20">الرمز</th>
              <th className="py-3 px-4 font-bold w-48">النظام / المرجعية</th>
              <th className="py-3 px-4 font-bold">الحد التنظيمي الملزم</th>
              <th className="py-3 px-4 font-bold">دور منصة مِدراك المساند</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
            {matrix.map((row) => (
              <tr key={row.code} className="hover:bg-[#F9FAFB] dark:hover:bg-[#22272C]">
                <td className="py-3 px-4 font-mono font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{row.code}</td>
                <td className="py-3 px-4 font-semibold text-[#1A202C] dark:text-[#ECEFF4]">{row.system}</td>
                <td className="py-3 px-4 text-[#4A5568] dark:text-[#CBD5E1]">{row.boundary}</td>
                <td className="py-3 px-4 text-[#1B5E4B] dark:text-[#7AC7AE] font-medium">{row.midrak_role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
