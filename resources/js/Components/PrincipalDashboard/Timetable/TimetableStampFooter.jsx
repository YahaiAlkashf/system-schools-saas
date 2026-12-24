import { usePage } from '@inertiajs/react';

export default function TimetableStampFooter() {
  const { auth } = usePage().props;
  const branding = auth?.branding || {};
  const stampSrc = branding.stamp_data_uri || branding.stamp_url || null;

  return (
    <div className="p-4 border-t border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between gap-4">
      <div className="text-center min-w-[140px]">
        <div className="text-[11px] font-bold text-[#4A5568] dark:text-[#CBD5E1] mb-1">
          الختم الرسمي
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
  );
}
