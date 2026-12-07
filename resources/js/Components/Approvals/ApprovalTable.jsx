import { useState } from 'react';

const STATUS_STYLES = {
  draft: 'bg-[#F3F5F7] text-[#4A5568] dark:bg-[#252A30] dark:text-[#CBD5E1]',
  in_progress: 'bg-[#EEF2F7] text-[#1F3A5F] dark:bg-[#1E293B] dark:text-[#93C5FD]',
  pending_approval: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
  returned: 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#3B1F22] dark:text-[#FCA5A5]',
  issued: 'bg-[#EEF5F2] text-[#1B5E4B] dark:bg-[#1F332C] dark:text-[#7AC7AE]',
  closed_or_archived: 'bg-[#EEF2F7] text-[#1F3A5F] dark:bg-[#1E293B] dark:text-[#93C5FD]',
  referred_to_education_department: 'bg-[#F5F3FF] text-[#5B21B6] dark:bg-[#2E1065] dark:text-[#C4B5FD]',
};

/**
 * جدول سجلات الاعتماد المشترك بين لوحة الوكيل ولوحة المدير.
 * actions(record, { notes, setNotes }) تُرجع أزرار الإجراءات المتاحة لهذا السجل.
 */
export default function ApprovalTable({ records, actions, emptyText }) {
  const [openNotes, setOpenNotes] = useState({});

  if (!records.length) {
    return (
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-10 text-center text-xs text-[#5A6577] dark:text-[#9AA3AF]">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577] dark:text-[#9AA3AF]">
            <tr>
              <th className="py-2.5 px-3">السجل</th>
              <th className="py-2.5 px-3">الحالة</th>
              <th className="py-2.5 px-3">الوكيل</th>
              <th className="py-2.5 px-3">التوقيعات الخارجية</th>
              <th className="py-2.5 px-3">ملاحظات الاعتماد</th>
              <th className="py-2.5 px-3 w-64">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
            {records.map((record) => (
              <tr key={record.id} className="align-top hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]">
                <td className="py-3 px-3">
                  <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">{record.title}</div>
                  <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                    نموذج {record.form_code}
                    {record.reference ? ` • مرجع ${record.reference}` : ''}
                    {record.is_confidential ? ' • سري' : ''}
                  </div>
                  {record.is_archived && (
                    <div className="text-[10.5px] text-[#1B5E4B] dark:text-[#7AC7AE] mt-0.5">
                      مؤرشف في {record.archived_at}
                    </div>
                  )}
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10.5px] font-bold ${
                      STATUS_STYLES[record.status] || STATUS_STYLES.draft
                    }`}
                  >
                    {record.status_label}
                  </span>
                </td>
                <td className="py-3 px-3 text-[#4A5568] dark:text-[#CBD5E1]">
                  {record.creator_name || '—'}
                  {record.submitted_at && (
                    <div className="text-[10.5px] text-[#7A869A]">رُفع: {record.submitted_at}</div>
                  )}
                </td>
                <td className="py-3 px-3">
                  {record.signature_links.length === 0 ? (
                    <span className="text-[#7A869A]">—</span>
                  ) : (
                    <ul className="space-y-1">
                      {record.signature_links.map((link) => (
                        <li key={link.id} className="text-[11px]">
                          <span className="font-semibold">{link.signer_name}</span>
                          <span className="text-[#5A6577]"> — {link.state}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
                <td className="py-3 px-3 text-[#5A6577] dark:text-[#9AA3AF] max-w-[220px]">
                  {record.review_notes || '—'}
                </td>
                <td className="py-3 px-3">
                  {actions(record, {
                    notes: openNotes[record.id] ?? '',
                    setNotes: (value) => setOpenNotes((prev) => ({ ...prev, [record.id]: value })),
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
