import { useState, useRef, useMemo } from 'react';
import axios from 'axios';
import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  TableCellsIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import {
  STUDENT_IMPORT_FIELDS,
  buildMappedStudentRows,
  parseNoorExcelFile,
} from './noorImportParser';

export default function StudentNoorImportModal({ isOpen, onClose, onSuccess }) {
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1); // 1: upload | 2: map & preview | 3: summary
  const [defaultAcademicYear, setDefaultAcademicYear] = useState('1448-1449');
  const [duplicateMode, setDuplicateMode] = useState('update');

  const [fileName, setFileName] = useState('');
  const [parsed, setParsed] = useState(null);
  const [mapping, setMapping] = useState({});
  const [parseError, setParseError] = useState('');

  const [importing, setImporting] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);

  const mappedRows = useMemo(() => {
    if (!parsed) return [];
    return buildMappedStudentRows(parsed.rawRows, mapping);
  }, [parsed, mapping]);

  if (!isOpen) return null;

  const resetAll = () => {
    setStep(1);
    setFileName('');
    setParsed(null);
    setMapping({});
    setParseError('');
    setResultSummary(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParseError('');
    setFileName(file.name);

    try {
      const info = await parseNoorExcelFile(file);
      setParsed(info);
      setMapping(info.mapping);
      setStep(2);
    } catch (err) {
      setParseError(err.message || 'تعذر قراءة الملف. تأكد أنه ملف Excel أو CSV صالح.');
    }
  };

  const handleConfirmImport = async () => {
    if (mapping.name === undefined || mapping.name === '') {
      setParseError('يرجى ربط عمود «اسم الطالب» أولاً قبل الاستيراد.');
      return;
    }
    if (mappedRows.length === 0) {
      setParseError('لم يتم العثور على صفوف طلاب صالحة للاستيراد.');
      return;
    }

    setImporting(true);
    setParseError('');
    try {
      const res = await axios.post('/principal/staff/students/import', {
        default_academic_year: defaultAcademicYear.trim() || '1448-1449',
        duplicate_mode: duplicateMode,
        rows: mappedRows,
      });

      setResultSummary({
        message: res.data.message,
        ...res.data.summary,
      });
      setStep(3);
      onSuccess?.(res.data.message);
    } catch (err) {
      const errors = err.response?.data?.errors;
      const firstErr = errors ? Object.values(errors).flat()[0] : null;
      setParseError(firstErr || err.response?.data?.message || 'حدث خطأ أثناء استيراد الطلاب.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-3xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center">
              <TableCellsIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">
                الاستيراد الذكي للطلاب من منصة نور (Excel / CSV)
              </h3>
              <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                يتخطّى ترويسة نور تلقائياً، يطابق الأعمدة العربية، وينظف أرقام الهوية والجوال دون تكرار
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-[#8A94A6] hover:text-[#1A202C] dark:hover:text-white cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {parseError && (
            <div className="p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-[#B91C1C] dark:text-[#F87171] text-xs flex items-center gap-2">
              <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* STEP 1: UPLOAD */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                    العام الدراسي الافتراضي *
                  </label>
                  <input
                    type="text"
                    value={defaultAcademicYear}
                    onChange={(e) => setDefaultAcademicYear(e.target.value)}
                    placeholder="1448-1449"
                    className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                    عند وجود طالب مسجّل مسبقاً
                  </label>
                  <select
                    value={duplicateMode}
                    onChange={(e) => setDuplicateMode(e.target.value)}
                    className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md py-2 text-xs"
                  >
                    <option value="update">تحديث بياناته (الصف/الفصل/الجوال) دون تكرار</option>
                    <option value="skip">تجاهل المكرر وإضافة الطلاب الجدد فقط</option>
                  </select>
                </div>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#1B5E4B]/50 dark:border-[#2D8A6E]/60 rounded-lg p-8 text-center bg-[#F7F8FA] dark:bg-[#14171A] hover:bg-[#EEF5F2]/50 dark:hover:bg-[#1F332C]/30 transition-colors cursor-pointer space-y-2"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <ArrowUpTrayIcon className="w-9 h-9 mx-auto text-[#1B5E4B] dark:text-[#7AC7AE]" />
                <div className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                  اضغط لاختيار ملف إكسل منصة نور (.xlsx / .xls / .csv)
                </div>
                <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                  يدعم تقارير «بيانات الطلاب» المصدّرة مباشرة من نظام نور حتى 2000 طالب في المرة الواحدة
                </p>
              </div>

              <div className="flex items-center justify-between p-3 rounded-md bg-[#EEF2F7]/70 dark:bg-[#1E293B]/60 border border-[#CBD5E1] dark:border-[#334155] text-xs">
                <span className="text-[#1F3A5F] dark:text-[#93C5FD] font-semibold">
                  لا تملك ملف نور حالياً؟ يمكنك تحميل قالب جاهز وتعبئته
                </span>
                <a
                  href="/principal/staff/students/import-template"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#CBD5E1] dark:border-[#334155] text-[#1F3A5F] dark:text-[#93C5FD] font-bold hover:bg-[#F8FAFC]"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>تحميل القالب</span>
                </a>
              </div>
            </div>
          )}

          {/* STEP 2: COLUMN MAPPING & LIVE PREVIEW */}
          {step === 2 && parsed && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold">
                <span>
                  الملف: <strong>{fileName}</strong> — تم اكتشاف <strong>{mappedRows.length}</strong> طالب جاهز للاستيراد
                  {parsed.headerRowIndex > 0 ? ` (تم تخطّي ${parsed.headerRowIndex} صف ترويسة تلقائياً)` : ''}
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="underline font-bold cursor-pointer"
                >
                  تغيير الملف
                </button>
              </div>

              {/* Column Mapping Grid */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                  مطابقة أعمدة الملف (تم الربط تلقائياً — يمكنك تعديل أي عمود إذا لزم):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {STUDENT_IMPORT_FIELDS.map((field) => (
                    <div
                      key={field.key}
                      className="p-2 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] space-y-1"
                    >
                      <label className="block text-[11px] font-semibold text-[#374151] dark:text-[#D1D5DB]">
                        {field.label}
                      </label>
                      <select
                        value={mapping[field.key] ?? ''}
                        onChange={(e) =>
                          setMapping((prev) => ({
                            ...prev,
                            [field.key]: e.target.value === '' ? undefined : Number(e.target.value),
                          }))
                        }
                        className="w-full py-1.5 rounded border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs"
                      >
                        <option value="">— تجاهل —</option>
                        {parsed.headers.map((h, idx) => (
                          <option key={idx} value={idx}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Preview First 5 Students */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                  معاينة أول 5 طلاب قبل الحفظ:
                </div>
                <div className="border border-[#E2E6EC] dark:border-[#2B3036] rounded-md overflow-x-auto">
                  <table className="w-full text-right text-[11px]">
                    <thead className="bg-[#F7F8FA] dark:bg-[#14171A] border-b border-[#E2E6EC] dark:border-[#2B3036] text-[#5A6577]">
                      <tr>
                        <th className="py-2 px-2.5">اسم الطالب</th>
                        <th className="py-2 px-2.5">الهوية</th>
                        <th className="py-2 px-2.5">الصف</th>
                        <th className="py-2 px-2.5">الفصل</th>
                        <th className="py-2 px-2.5">جوال ولي الأمر</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
                      {mappedRows.slice(0, 5).map((r, i) => (
                        <tr key={i}>
                          <td className="py-2 px-2.5 font-semibold">{r.name || '—'}</td>
                          <td className="py-2 px-2.5 font-mono">{r.national_id || '—'}</td>
                          <td className="py-2 px-2.5">{r.grade || '—'}</td>
                          <td className="py-2 px-2.5">{r.classroom || '—'}</td>
                          <td className="py-2 px-2.5 font-mono">{r.parent_phone || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: RESULT SUMMARY */}
          {step === 3 && resultSummary && (
            <div className="py-6 text-center space-y-4">
              <CheckCircleIcon className="w-12 h-12 mx-auto text-[#1B5E4B] dark:text-[#7AC7AE]" />
              <h4 className="text-base font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                {resultSummary.message}
              </h4>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
                <div className="p-3 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]">
                  <div className="text-xl font-extrabold">{resultSummary.created}</div>
                  <div className="text-[11px] font-semibold">طالب جديد</div>
                </div>
                <div className="p-3 rounded-lg bg-[#EEF2F7] dark:bg-[#1E293B] text-[#1F3A5F] dark:text-[#93C5FD]">
                  <div className="text-xl font-extrabold">{resultSummary.updated}</div>
                  <div className="text-[11px] font-semibold">تم تحديثه</div>
                </div>
                <div className="p-3 rounded-lg bg-[#F3F5F7] dark:bg-[#252A30] text-[#5A6577] dark:text-[#CBD5E1]">
                  <div className="text-xl font-extrabold">{resultSummary.skipped}</div>
                  <div className="text-[11px] font-semibold">تم تخطّيه</div>
                </div>
              </div>
              {resultSummary.skipped_reasons?.length > 0 && (
                <div className="text-right max-w-md mx-auto p-3 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] text-[#B91C1C] dark:text-[#FCA5A5] text-[11px] space-y-1">
                  <div className="font-bold">ملاحظات الصفوف المتخطاة:</div>
                  {resultSummary.skipped_reasons.map((msg, i) => (
                    <div key={i}>• {msg}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] flex items-center justify-end gap-2.5 shrink-0">
          {step === 1 && (
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
            >
              إغلاق
            </button>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                disabled={importing}
                onClick={resetAll}
                className="px-4 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
              >
                رجوع
              </button>
              <button
                type="button"
                disabled={importing || mappedRows.length === 0}
                onClick={handleConfirmImport}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                <ArrowUpTrayIcon className="w-4 h-4" />
                <span>{importing ? 'جارٍ الاستيراد...' : `تأكيد استيراد (${mappedRows.length}) طالب`}</span>
              </button>
            </>
          )}

          {step === 3 && (
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-bold cursor-pointer"
            >
              تم — عرض سجل الطلاب
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
