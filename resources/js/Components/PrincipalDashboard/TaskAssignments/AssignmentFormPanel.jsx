export default function AssignmentFormPanel({
  template,
  form,
  onChange,
  onResetDefaults,
  onPrintPdf,
  onDownloadWord,
  onSave,
  saving,
  savingMode,
  activeRecord,
  formError,
  staffOptions = [],
}) {
  const handleField = (key) => (e) => {
    const val = e.target.value;
    if (key === 'assigneeName') {
      const matched = staffOptions.find((s) => s.name === val);
      onChange({
        ...form,
        assigneeName: val,
        civilId: matched?.national_id && !form.civilId ? matched.national_id : form.civilId,
      });
      return;
    }
    onChange({ ...form, [key]: val });
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col h-full">
      <datalist id="assignment-staff-names">
        {staffOptions.map((s) => (
          <option key={s.id} value={s.name}>
            {s.role}
          </option>
        ))}
      </datalist>
      {/* Form Header */}
      <div className="px-5 py-4 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">بيانات مسودة التكليف</h2>
            {activeRecord && (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  activeRecord.status === 'issued'
                    ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE]'
                    : 'bg-[#FEF3C7] dark:bg-[#3A2E14] text-[#92400E] dark:text-[#FCD34D]'
                }`}
              >
                {activeRecord.status === 'issued' ? 'قرار معتمد' : 'مسودة محفوظة'}
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            تظهر التعديلات فوراً في المعاينة الجانبية
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          title="استعادة القيم التلقائية"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] text-[11px] font-medium text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px]">restart_alt</span>
          <span>استعادة التلقائي</span>
        </button>
      </div>

      {/* Form Fields */}
      <div className="p-5 space-y-5 overflow-y-auto flex-1">
        {formError && (
          <div className="px-3.5 py-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#B91C1C] dark:text-[#FCA5A5] font-medium">
            {formError}
          </div>
        )}

        {/* Section 1: Assignee Info */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
            بيانات الموظف المكلف
          </h3>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
              اسم المكلف <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              list="assignment-staff-names"
              value={form.assigneeName}
              onChange={handleField('assigneeName')}
              placeholder="مثال: فهد بن عبد العزيز التميمي"
              className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
              رقم السجل المدني / الهوية <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.civilId}
              onChange={handleField('civilId')}
              placeholder="10XXXXXXXX"
              className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] text-left font-mono focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
            />
          </div>
        </div>

        {/* Section 2: School & Decision Info (Auto-filled & Editable) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
            <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
              بيانات القرار والمدرسة
            </h3>
            <span className="text-[10px] text-[#5A6577] dark:text-[#9AA3AF]">تُعبأ تلقائياً وقابلة للتعديل</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم المدرسة</label>
              <input
                type="text"
                value={form.schoolName}
                onChange={handleField('schoolName')}
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الإدارة التعليمية / المنطقة</label>
              <input
                type="text"
                value={form.regionName}
                onChange={handleField('regionName')}
                placeholder="مثال: بمنطقة الرياض"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم مدير المدرسة</label>
            <input
              type="text"
              value={form.principalName}
              onChange={handleField('principalName')}
              className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اليوم</label>
              <input
                type="text"
                value={form.day}
                onChange={handleField('day')}
                placeholder="مثال: الأحد"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">التاريخ (هجري)</label>
              <input
                type="text"
                dir="ltr"
                value={form.hijriDate}
                onChange={handleField('hijriDate')}
                placeholder="1447/01/01"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] text-left font-mono focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">العام الدراسي (هجري)</label>
              <input
                type="text"
                dir="ltr"
                value={form.academicYear}
                onChange={handleField('academicYear')}
                placeholder="1447"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] text-left font-mono focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">مدة التكليف</label>
              <input
                type="text"
                value={form.duration}
                onChange={handleField('duration')}
                placeholder="عام دراسي"
                className="w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="p-4 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] rounded-b-lg space-y-2.5">
        {/* Database Save Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave('issued')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>
              {saving && savingMode === 'issued'
                ? 'جاري الاعتماد...'
                : activeRecord
                  ? 'تحديث واعتماد القرار'
                  : 'اعتماد وحفظ القرار'}
            </span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => onSave('draft')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#1A202C] dark:text-[#ECEFF4] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px] text-[#5A6577] dark:text-[#9AA3AF]">save</span>
            <span>
              {saving && savingMode === 'draft'
                ? 'جاري الحفظ...'
                : activeRecord
                  ? 'حفظ التعديلات كمسودة'
                  : 'حفظ كمسودة'}
            </span>
          </button>
        </div>

        {/* Export / Print Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPrintPdf}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] hover:bg-[#DCECE5] dark:hover:bg-[#274239] text-[#1B5E4B] dark:text-[#7AC7AE] text-xs font-semibold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]">print</span>
            <span>طباعة / حفظ PDF</span>
          </button>

          <button
            type="button"
            onClick={onDownloadWord}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#1A202C] dark:text-[#ECEFF4] text-xs font-semibold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px] text-[#1B5E4B] dark:text-[#7AC7AE]">description</span>
            <span>تحميل Word</span>
          </button>
        </div>
      </div>
    </div>
  );
}
