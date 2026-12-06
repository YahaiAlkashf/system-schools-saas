import { Head, Link } from '@inertiajs/react';
import VicePrincipalLayout from '@/Layouts/VicePrincipalLayout';
import QrImage from '@/Components/PrincipalDashboard/Ihsan/QrImage';

function Section({ section }) {
  if (section.type === 'field') {
    return (
      <div className="flex gap-2 text-xs border-b border-dashed border-[#CBD5E1] pb-1">
        <span className="font-bold text-[#1F3A5F] min-w-[45%]">{section.label}</span>
        <span className="text-[#1A202C]">{section.value}</span>
      </div>
    );
  }

  if (section.type === 'text') {
    return (
      <div className="text-xs space-y-1">
        <div className="font-bold text-[#1F3A5F]">{section.label}</div>
        <p className="leading-6 text-[#1A202C] whitespace-pre-line">{section.value}</p>
      </div>
    );
  }

  if (section.type === 'checklist') {
    return (
      <div className="space-y-1">
        <div className="font-bold text-xs text-[#1F3A5F]">{section.label}</div>
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#EEF2F7]">
              <th className="border border-[#CBD5E1] px-2 py-1 text-right">البند</th>
              <th className="border border-[#CBD5E1] px-2 py-1 w-20">النتيجة</th>
              <th className="border border-[#CBD5E1] px-2 py-1 w-40">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {section.items.map((item, index) => (
              <tr key={index}>
                <td className="border border-[#CBD5E1] px-2 py-1">{item.label}</td>
                <td className="border border-[#CBD5E1] px-2 py-1 text-center">{item.choice || '—'}</td>
                <td className="border border-[#CBD5E1] px-2 py-1">{item.notes || ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const rows = section.rows || [];
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));

  if (columns.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1">
      <div className="font-bold text-xs text-[#1F3A5F]">{section.label}</div>
      <table className="w-full border-collapse text-[11px]">
        <thead>
          <tr className="bg-[#EEF2F7]">
            {columns.map((column) => (
              <th key={column} className="border border-[#CBD5E1] px-2 py-1 text-right">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((column) => (
                <td key={column} className="border border-[#CBD5E1] px-2 py-1">
                  {row[column] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DocumentPrint({ document, backUrl }) {
  return (
    <VicePrincipalLayout>
      <Head title={`طباعة — ${document.title}`} />

      <div className="no-print flex items-center justify-between gap-3 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-4">
        <div>
          <h1 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">{document.title}</h1>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            نسخة الطباعة الرسمية مع الترويسة ورمز التحقق والتواقيع.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={backUrl}
            className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold"
          >
            رجوع
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-md bg-[#1F3A5F] text-white text-xs font-semibold cursor-pointer"
          >
            طباعة المستند
          </button>
        </div>
      </div>

      <div className="bg-white text-[#1A202C] border border-[#E2E6EC] rounded-lg p-6 space-y-4 print:border-0 print:p-0">
        {/* Official header */}
        <div className="text-center space-y-1 border-b-2 border-[#1F3A5F] pb-3">
          <div className="text-xs font-semibold">{document.header.region_name}</div>
          <div className="text-sm font-extrabold">{document.header.school_name}</div>
          <div className="text-[11px] text-[#4A5568]">
            {document.header.academic_year} • {document.header.semester} • {document.header.record_date}
          </div>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-extrabold">{document.title}</div>
            <div className="text-[11px] text-[#4A5568]">
              نموذج {document.form_code}
              {document.reference ? ` • الرقم المرجعي: ${document.reference}` : ''}
              {document.documentation_channel ? ` • قناة التوثيق: ${document.documentation_channel}` : ''}
            </div>
            <div className="text-[11px] text-[#4A5568]">
              الحالة: {document.status_label}
              {document.is_confidential ? ' • مستند سري' : ''}
            </div>
          </div>

          <div className="text-center shrink-0">
            {/* يُرسم الرمز بدقة عالية (480px) ويُعرض بحجم صغير، فيبقى واضحاً في الطباعة. */}
            <QrImage
              value={document.verification.url}
              size={480}
              margin={2}
              alt="رمز التحقق"
              className="w-[110px] h-[110px] mx-auto"
            />
            <div className="text-[9px] text-[#4A5568] mt-1">تحقق: {document.verification.code}</div>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {document.sections.length === 0 ? (
            <p className="text-xs text-[#5A6577]">لا توجد بيانات محفوظة في هذا المستند.</p>
          ) : (
            document.sections.map((section, index) => <Section key={index} section={section} />)
          )}
        </div>

        {/* Signatures and stamp */}
        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#CBD5E1]">
          <div className="text-center space-y-1">
            <div className="text-[11px] font-bold text-[#4A5568]">توقيع وكيل المدرسة</div>
            {document.signatures.vice_principal_signature ? (
              <img
                src={document.signatures.vice_principal_signature}
                alt="توقيع الوكيل"
                className="h-14 mx-auto object-contain"
              />
            ) : (
              <div className="h-14" />
            )}
            <div className="text-[11px] font-semibold">{document.signatures.vice_principal_name}</div>
            {document.signatures.vice_principal_signed_at && (
              <div className="text-[9.5px] text-[#5A6577]">{document.signatures.vice_principal_signed_at}</div>
            )}
          </div>

          <div className="text-center space-y-1">
            <div className="text-[11px] font-bold text-[#4A5568]">ختم المدرسة</div>
            {document.signatures.stamp_data_uri ? (
              <img src={document.signatures.stamp_data_uri} alt="ختم المدرسة" className="h-16 mx-auto object-contain" />
            ) : (
              <div className="h-16" />
            )}
          </div>

          <div className="text-center space-y-1">
            <div className="text-[11px] font-bold text-[#4A5568]">اعتماد مدير المدرسة</div>
            {document.signatures.principal_signature ? (
              <img
                src={document.signatures.principal_signature}
                alt="توقيع المدير"
                className="h-14 mx-auto object-contain"
              />
            ) : (
              <div className="h-14" />
            )}
            <div className="text-[11px] font-semibold">{document.signatures.principal_name}</div>
            {document.signatures.principal_approved_at && (
              <div className="text-[9.5px] text-[#5A6577]">{document.signatures.principal_approved_at}</div>
            )}
          </div>
        </div>

        <div className="text-[9px] text-[#5A6577] text-center pt-2 border-t border-dashed border-[#CBD5E1]">
          للتحقق من صحة هذا المستند امسح رمز QR أو افتح الرابط: {document.verification.url}
          {document.archive.is_archived ? ` • مؤرشف في ${document.archive.archived_at}` : ''}
        </div>
      </div>
    </VicePrincipalLayout>
  );
}
