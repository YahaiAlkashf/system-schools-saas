import { useState } from 'react';
import axios from 'axios';

const STATUS_STYLES = {
  issued: 'bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]',
  closed_or_archived: 'bg-[#EEF2F7] text-[#1F3A5F] dark:bg-[#1E293B] dark:text-[#93C5FD]',
  referred_to_education_department: 'bg-[#F5F3FF] text-[#5B21B6] dark:bg-[#2E1065] dark:text-[#C4B5FD]',
};

/**
 * أرشيف المستندات المشترك: البحث والتصفية ثم فتح نسخة الطباعة الرسمية.
 */
export default function ArchiveWorkspace({ initialRecords, statusOptions, baseUrl, printBaseUrl }) {
  const [records, setRecords] = useState(initialRecords || []);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async (nextSearch, nextStatus) => {
    setLoading(true);
    try {
      const res = await axios.get(baseUrl, {
        params: { search: nextSearch || undefined, status: nextStatus || undefined },
        headers: { Accept: 'application/json' },
      });
      setRecords(res.data.records || []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[11px] font-semibold mb-1">بحث بالعنوان أو الرقم أو المرجع</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load(search, status)}
            className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
          />
        </div>

        <div className="min-w-[180px]">
          <label className="block text-[11px] font-semibold mb-1">الحالة</label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              load(search, e.target.value);
            }}
            className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
          >
            <option value="">كل الحالات</option>
            {Object.entries(statusOptions || {}).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => load(search, status)}
          disabled={loading}
          className="px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'جاري البحث...' : 'بحث'}
        </button>
      </div>

      {records.length === 0 ? (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
          لا توجد مستندات مؤرشفة أو معتمدة بعد.
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
                <tr>
                  <th className="py-2.5 px-3">المستند</th>
                  <th className="py-2.5 px-3">الحالة</th>
                  <th className="py-2.5 px-3">الاعتماد</th>
                  <th className="py-2.5 px-3">الأرشفة</th>
                  <th className="py-2.5 px-3 w-32">طباعة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                    <td className="py-3 px-3">
                      <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{record.title}</div>
                      <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                        نموذج {record.form_code}
                        {record.reference ? ` • مرجع ${record.reference}` : ''}
                        {record.is_confidential ? ' • سري' : ''}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          STATUS_STYLES[record.status] || STATUS_STYLES.issued
                        }`}
                      >
                        {record.status_label}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#4A5568] dark:text-[#CBD5E1]">
                      {record.approver_name || '—'}
                      {record.approved_at && <div className="text-[10.5px] text-[#7A869A]">{record.approved_at}</div>}
                    </td>
                    <td className="py-3 px-3 text-[#4A5568] dark:text-[#CBD5E1]">
                      {record.is_archived ? record.archived_at : 'غير مؤرشف'}
                    </td>
                    <td className="py-3 px-3">
                      <a
                        href={`${printBaseUrl}/${record.id}/print`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#1F3A5F] text-white text-[11px] font-semibold"
                      >
                        <span className="material-symbols-outlined text-[15px]">print</span>
                        <span>طباعة</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
