const PRIORITIES = {
  normal: 'عادية',
  high: 'عالية',
  urgent: 'عاجلة',
};

const inputClass =
  'w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs';
const labelClass = 'block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1';

/**
 * حقول الحوكمة فوق النموذج: السرية وقناة التوثيق والأولوية والاستحقاق والرقم المرجعي،
 * مع بيانات الترويسة الرسمية القابلة للتعديل لهذا المستند وحده.
 */
export default function FormGovernancePanel({
  governance,
  onGovernanceChange,
  headerMeta,
  onHeaderChange,
  confidentialityOptions = {},
  channelOptions = {},
}) {
  const set = (key, value) => onGovernanceChange({ ...governance, [key]: value });

  return (
    <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 space-y-4">
      <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">بيانات الحوكمة والترويسة الرسمية</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className={labelClass}>مستوى السرية</label>
          <select
            value={governance.confidentiality_level}
            onChange={(e) => set('confidentiality_level', e.target.value)}
            className={inputClass}
          >
            {Object.entries(confidentialityOptions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>قناة التوثيق</label>
          <select
            value={governance.documentation_channel}
            onChange={(e) => set('documentation_channel', e.target.value)}
            className={inputClass}
          >
            <option value="">— بدون —</option>
            {Object.entries(channelOptions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>الأولوية</label>
          <select value={governance.priority} onChange={(e) => set('priority', e.target.value)} className={inputClass}>
            <option value="">— بدون —</option>
            {Object.entries(PRIORITIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>تاريخ الاستحقاق</label>
          <input
            type="date"
            value={governance.due_date}
            onChange={(e) => set('due_date', e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label className={labelClass}>الرقم المرجعي</label>
          <input
            type="text"
            value={governance.reference}
            onChange={(e) => set('reference', e.target.value)}
            placeholder="مثال: 1448/12/45"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#E2E6EC] dark:border-[#2B3036]">
        <div>
          <label className={labelClass}>اسم إدارة التعليم في الترويسة</label>
          <input
            type="text"
            value={headerMeta.regionName || ''}
            onChange={(e) => onHeaderChange({ ...headerMeta, regionName: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>اسم المدرسة في الترويسة</label>
          <input
            type="text"
            value={headerMeta.schoolName || ''}
            onChange={(e) => onHeaderChange({ ...headerMeta, schoolName: e.target.value })}
            className={inputClass}
          />
        </div>
        <p className="md:col-span-2 text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
          القيمتان محفوظتان في إعدادات المدرسة، وتعديلهما هنا يخص هذا المستند فقط.
        </p>
      </div>
    </div>
  );
}
