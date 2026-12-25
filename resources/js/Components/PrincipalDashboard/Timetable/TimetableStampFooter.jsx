import { usePage } from '@inertiajs/react';
import { useSchoolStampSelector } from '../../../hooks/useSchoolStampSelector';
import SchoolStampSelector from '../../Common/SchoolStampSelector';

export default function TimetableStampFooter() {
  const { auth } = usePage().props;
  const {
    branding,
    schoolOptions,
    selectedKey,
    setSelectedKey,
    activeSchoolName,
    activeStampSrc: stampSrc,
  } = useSchoolStampSelector();

  return (
    <div className="border-t border-[#E2E6EC] dark:border-[#2B3036]">
      <div className="px-4 pt-3 print:hidden">
        <SchoolStampSelector
          schoolOptions={schoolOptions}
          selectedKey={selectedKey}
          onChange={(key) => setSelectedKey(key)}
        />
      </div>

      <div className="p-4 flex items-center justify-between gap-4">
        <div className="text-center min-w-[140px]">
          <div className="text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
            الختم الرسمي {schoolOptions.length > 1 ? `— ${activeSchoolName}` : ''}
          </div>
          {stampSrc ? (
            <img
              src={stampSrc}
              alt="الختم الرسمي"
              className="h-16 mx-auto object-contain"
            />
          ) : (
            <div className="h-12" />
          )}
        </div>

        <div className="text-center min-w-[160px]">
          <div className="text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
            اعتماد مدير المدرسة
          </div>
          {branding.signature_data ? (
            <img
              src={branding.signature_data}
              alt="توقيع مدير المدرسة"
              className="h-14 mx-auto object-contain"
            />
          ) : (
            <div className="h-12" />
          )}
          <div className="text-[11px] font-semibold text-[#1A202C] dark:text-[#ECEFF4]">
            {auth?.user?.name || ''}
          </div>
        </div>
      </div>
    </div>
  );
}
