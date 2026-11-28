const inputCls =
  'w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function CommitteeFormPanel({
  template,
  form,
  onChange,
  onResetDefaults,
  onSave,
  saving,
  savingMode,
  activeRecord,
  formError,
  staffOptions = [],
  onPrintPdf,
  onDownloadWord,
}) {
  const handleField = (key) => (e) => {
    onChange({ ...form, [key]: e.target.value });
  };

  const handleMemberChange = (index, field, value) => {
    const nextMembers = (form.members || []).map((m, i) =>
      i === index ? { ...m, [field]: value } : m
    );
    onChange({ ...form, members: nextMembers });
  };

  const handleAddMember = () => {
    onChange({
      ...form,
      members: [
        ...(form.members || []),
        { name: '', jobTitle: 'معلم', role: 'عضواً' },
      ],
    });
  };

  const handleRemoveMember = (index) => {
    onChange({
      ...form,
      members: (form.members || []).filter((_, i) => i !== index),
    });
  };

  const handleDutiesTextChange = (e) => {
    const lines = e.target.value.split('\n');
    onChange({ ...form, duties: lines });
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col max-h-[calc(100vh-11rem)]">
      {/* Staff Autocomplete Datalist */}
      <datalist id="school-staff-names">
        {staffOptions.map((s) => (
          <option key={s.id} value={s.name}>
            {s.role}
          </option>
        ))}
      </datalist>

      {/* Form Header */}
      <div className="px-5 py-3.5 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">بيانات قرار التشكيل</h2>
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
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E2E6EC] dark:border-[#2B3036] text-[11px] font-medium text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px]">restart_alt</span>
          <span>استعادة التلقائي</span>
        </button>
      </div>

      {/* Form Body */}
      <div className="p-4 space-y-5 overflow-y-auto flex-1">
        {formError && (
          <div className="px-3.5 py-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#B91C1C] dark:text-[#FCA5A5] font-medium">
            {formError}
          </div>
        )}

        {/* Section 1: School & Year Info */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
            بيانات المدرسة والعام الدراسي
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم المدرسة</label>
              <input type="text" value={form.schoolName} onChange={handleField('schoolName')} className={inputCls} />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الإدارة التعليمية / المنطقة</label>
              <input type="text" value={form.regionName} onChange={handleField('regionName')} placeholder="مثال: بمنطقة الرياض" className={inputCls} />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">العام الدراسي (هجري)</label>
              <input type="text" dir="ltr" value={form.academicYear} onChange={handleField('academicYear')} placeholder="1448هـ" className={`${inputCls} text-left font-mono`} />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم مدير المدرسة</label>
              <input type="text" value={form.principalName} onChange={handleField('principalName')} className={inputCls} />
            </div>
          </div>
        </div>

        {/* Section 2: Members */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
            <div>
              <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                أعضاء {template.title} ({(form.members || []).length})
              </h3>
              {staffOptions.length > 0 && (
                <p className="text-[10px] text-[#5A6577] dark:text-[#9AA3AF]">
                  يمكنك الاختيار من قائمة منسوبي المدرسة أو الكتابة مباشرة
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleAddMember}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">person_add</span>
              <span>إضافة عضو</span>
            </button>
          </div>

          <div className="space-y-2">
            {(form.members || []).map((member, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2"
              >
                <div className="flex items-center justify-between text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                  <span className="font-semibold">عضو #{idx + 1}</span>
                  {(form.members || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(idx)}
                      className="text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    list="school-staff-names"
                    value={member.name}
                    onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                    placeholder="اسم العضو"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={member.jobTitle}
                    onChange={(e) => handleMemberChange(idx, 'jobTitle', e.target.value)}
                    placeholder={template.colJobLabel}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={member.role}
                    onChange={(e) => handleMemberChange(idx, 'role', e.target.value)}
                    placeholder={template.colRoleLabel}
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Editable Duties */}
        <div className="space-y-2">
          <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
            <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">{template.dutiesHeading}</h3>
            <span className="text-[10px] text-[#5A6577] dark:text-[#9AA3AF]">كل مهمة في سطر (اختياري)</span>
          </div>
          <textarea
            rows={4}
            value={(form.duties || []).join('\n')}
            onChange={handleDutiesTextChange}
            placeholder="أضف أو عدّل المهام هنا (كل مهمة في سطر منفصل)..."
            className={inputCls}
          />
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="p-3.5 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] rounded-b-lg space-y-2 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave('issued')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[17px]">verified</span>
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
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-white dark:bg-[#1C2024] border border-[#D4DAE2] dark:border-[#2B3036] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138] text-[#1A202C] dark:text-[#ECEFF4] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[17px] text-[#5A6577] dark:text-[#9AA3AF]">save</span>
            <span>{saving && savingMode === 'draft' ? 'جاري الحفظ...' : 'حفظ كمسودة'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
