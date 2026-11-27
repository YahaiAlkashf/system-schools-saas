import { useState, useCallback } from 'react';
import { usePage } from '@inertiajs/react';
import PrincipalLayout from '../../../Layouts/PrincipalLayout';
import { ASSIGNMENT_TEMPLATES } from '../../../Components/PrincipalDashboard/TaskAssignments/templatesData';
import TemplateSelector from '../../../Components/PrincipalDashboard/TaskAssignments/TemplateSelector';
import AssignmentFormPanel from '../../../Components/PrincipalDashboard/TaskAssignments/AssignmentFormPanel';
import AssignmentPreviewPanel from '../../../Components/PrincipalDashboard/TaskAssignments/AssignmentPreviewPanel';
import { downloadAssignmentAsWord } from '../../../Components/PrincipalDashboard/TaskAssignments/exportWord';

function getTodayHijriDefaults() {
  const now = new Date();
  let day = '';
  let hijriDate = '';
  let academicYear = '1447';

  try {
    day = new Intl.DateTimeFormat('ar-SA', { weekday: 'long' }).format(now);
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);

    const y = parts.find((p) => p.type === 'year')?.value || '1447';
    const m = parts.find((p) => p.type === 'month')?.value || '01';
    const d = parts.find((p) => p.type === 'day')?.value || '01';
    hijriDate = `${y}/${m}/${d}`;
    academicYear = y;
  } catch {
    day = 'الأحد';
    hijriDate = '1447/01/01';
    academicYear = '1447';
  }

  return { day, hijriDate, academicYear };
}

export default function TaskAssignmentsIndex() {
  const { props } = usePage();
  const user = props.auth?.user;

  const buildInitialForm = useCallback(
    (template) => {
      const { day, hijriDate, academicYear } = getTodayHijriDefaults();
      const city = user?.school?.city;
      return {
        assigneeName: '',
        civilId: '',
        schoolName: user?.school?.name || 'اسم المدرسة هنا',
        regionName: city ? `بمنطقة ${city}` : 'بمنطقة الرياض',
        principalName: user?.name || '',
        day,
        hijriDate,
        academicYear,
        duration: template?.defaultDuration || 'عام دراسي',
      };
    },
    [user]
  );

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [form, setForm] = useState(() => buildInitialForm(null));

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    setForm(buildInitialForm(tpl));
  };

  const handleResetDefaults = () => {
    setForm((prev) => ({
      ...buildInitialForm(selectedTemplate),
      assigneeName: prev.assigneeName,
      civilId: prev.civilId,
    }));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    if (!selectedTemplate) return;
    downloadAssignmentAsWord(selectedTemplate, form);
  };

  return (
    <PrincipalLayout>
      {!selectedTemplate ? (
        <TemplateSelector
          templates={ASSIGNMENT_TEMPLATES}
          onSelect={handleSelectTemplate}
        />
      ) : (
        <div className="space-y-4">
          {/* Split-Workspace Top Bar (hidden on print) */}
          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#2B3036]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedTemplate(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                <span>كل المسودات</span>
              </button>
              <div>
                <h1 className="text-base font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                  {selectedTemplate.title}
                </h1>
                <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                  أدخل البيانات في النموذج لمعاينتها الفورية ثم اطبع أو حمّل الملف
                </p>
              </div>
            </div>
          </div>

          {/* 2-Column Split View: Form (Right) + Live A4 Preview (Left) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="no-print xl:col-span-5 xl:sticky xl:top-20">
              <AssignmentFormPanel
                template={selectedTemplate}
                form={form}
                onChange={setForm}
                onResetDefaults={handleResetDefaults}
                onPrintPdf={handlePrintPdf}
                onDownloadWord={handleDownloadWord}
              />
            </div>

            <div className="xl:col-span-7 xl:h-[calc(100vh-11rem)]">
              <AssignmentPreviewPanel
                template={selectedTemplate}
                form={form}
              />
            </div>
          </div>
        </div>
      )}
    </PrincipalLayout>
  );
}
