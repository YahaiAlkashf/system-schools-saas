import { SPECIAL_ED_LEVELS, STAFF_COUNT_FIELDS } from './defaultPlanData';

const inputCls =
  'w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-2.5 py-1.5 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function GeneralDataFormTab({ generalData, onChange }) {
  const g = generalData || {};

  const setField = (key, value) => onChange({ ...g, [key]: value });

  // 1. Schools
  const addSchool = () =>
    setField('schools', [
      ...(g.schools || []),
      { id: `sch-${Date.now()}`, name: '', stage: '', founded: '', buildingType: 'حكومي', phone: '', status: 'مشترك', sharedWith: '' },
    ]);
  const updateSchool = (id, field, val) =>
    setField('schools', (g.schools || []).map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  const removeSchool = (id) => setField('schools', (g.schools || []).filter((r) => r.id !== id));

  // 2. Leadership
  const addLeader = () =>
    setField('leadership', [
      ...(g.leadership || []),
      { id: `ld-${Date.now()}`, role: 'وكيل', name: '', qualification: '', mobile: '', yTeacher: '', yVice: '', yPrincipal: '', yOther: '', startDate: '', yInSchool: '', courseDate: '' },
    ]);
  const updateLeader = (id, field, val) =>
    setField('leadership', (g.leadership || []).map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  const removeLeader = (id) => setField('leadership', (g.leadership || []).filter((r) => r.id !== id));

  // 3. Grades
  const addGrade = () =>
    setField('grades', [...(g.grades || []), { id: `gr-${Date.now()}`, label: '', classes: '', saudi: '', nonSaudi: '' }]);
  const updateGrade = (id, field, val) =>
    setField('grades', (g.grades || []).map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  const removeGrade = (id) => setField('grades', (g.grades || []).filter((r) => r.id !== id));

  // Special Ed
  const updateSpecialEd = (rowKey, idx, val) => {
    const se = g.specialEd || { classes: ['', '', ''], saudi: ['', '', ''], nonSaudi: ['', '', ''] };
    const nextArr = [...(se[rowKey] || ['', '', ''])];
    nextArr[idx] = val;
    setField('specialEd', { ...se, [rowKey]: nextArr });
  };

  // Complementary teachers
  const updateComp = (idx, field, val) => {
    const arr = [...(g.complementary || [{ specialty: '', schoolName: '', days: '' }, { specialty: '', schoolName: '', days: '' }])];
    arr[idx] = { ...(arr[idx] || {}), [field]: val };
    setField('complementary', arr);
  };

  // 4. Specialties
  const updateSpecialty = (idx, val) => {
    setField(
      'specialties',
      (g.specialties || []).map((s, i) => (i === idx ? { ...s, count: val } : s))
    );
  };

  // 5. Staff Counts
  const updateStaffCount = (key, val) => {
    setField('staffCounts', { ...(g.staffCounts || {}), [key]: val });
  };

  return (
    <div className="space-y-6">
      {/* 1. المدارس في المبنى */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
          <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">1. المدارس المشتركة في المبنى</h3>
          <button type="button" onClick={addSchool} className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer">
            + إضافة مدرسة
          </button>
        </div>
        {(g.schools || []).map((r, idx) => (
          <div key={r.id} className="p-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              <span className="font-semibold">مدرسة #{idx + 1}</span>
              <button type="button" onClick={() => removeSchool(r.id)} className="text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer">حذف</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input value={r.name} onChange={(e) => updateSchool(r.id, 'name', e.target.value)} placeholder="اسم المدرسة" className={inputCls} />
              <input value={r.stage} onChange={(e) => updateSchool(r.id, 'stage', e.target.value)} placeholder="المرحلة" className={inputCls} />
              <input value={r.founded} onChange={(e) => updateSchool(r.id, 'founded', e.target.value)} placeholder="تاريخ التأسيس" className={inputCls} />
              <input value={r.buildingType} onChange={(e) => updateSchool(r.id, 'buildingType', e.target.value)} placeholder="نوع المبنى" className={inputCls} />
              <input value={r.phone} onChange={(e) => updateSchool(r.id, 'phone', e.target.value)} placeholder="رقم الهاتف" className={inputCls} />
              <input value={r.status} onChange={(e) => updateSchool(r.id, 'status', e.target.value)} placeholder="الحالة (مستقل / مشترك)" className={inputCls} />
              <input value={r.sharedWith} onChange={(e) => updateSchool(r.id, 'sharedWith', e.target.value)} placeholder="اسم المدرسة في حالة الاشتراك" className={`${inputCls} col-span-2`} />
            </div>
          </div>
        ))}
      </div>

      {/* 2. بيانات الإدارة المدرسية (المدير والوكلاء) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
          <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">2. بيانات الإدارة المدرسية (المدير والوكلاء)</h3>
          <button type="button" onClick={addLeader} className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer">
            + إضافة قيادي
          </button>
        </div>
        {(g.leadership || []).map((r, idx) => (
          <div key={r.id} className="p-2.5 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              <span className="font-semibold">{r.role || `قيادي #${idx + 1}`}</span>
              <button type="button" onClick={() => removeLeader(r.id)} className="text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer">حذف</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input value={r.role} onChange={(e) => updateLeader(r.id, 'role', e.target.value)} placeholder="طبيعة العمل" className={inputCls} />
              <input list="op-school-staff-names" value={r.name} onChange={(e) => updateLeader(r.id, 'name', e.target.value)} placeholder="الاسم رباعياً" className={inputCls} />
              <input value={r.qualification} onChange={(e) => updateLeader(r.id, 'qualification', e.target.value)} placeholder="آخر مؤهل وتاريخه" className={inputCls} />
              <input dir="ltr" value={r.mobile} onChange={(e) => updateLeader(r.id, 'mobile', e.target.value)} placeholder="رقم الجوال" className={`${inputCls} text-left font-mono`} />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <input dir="ltr" value={r.yTeacher} onChange={(e) => updateLeader(r.id, 'yTeacher', e.target.value)} placeholder="معلم" className={`${inputCls} text-center font-mono`} />
              <input dir="ltr" value={r.yVice} onChange={(e) => updateLeader(r.id, 'yVice', e.target.value)} placeholder="وكيل" className={`${inputCls} text-center font-mono`} />
              <input dir="ltr" value={r.yPrincipal} onChange={(e) => updateLeader(r.id, 'yPrincipal', e.target.value)} placeholder="مدير" className={`${inputCls} text-center font-mono`} />
              <input dir="ltr" value={r.yOther} onChange={(e) => updateLeader(r.id, 'yOther', e.target.value)} placeholder="أخرى" className={`${inputCls} text-center font-mono`} />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <input value={r.startDate} onChange={(e) => updateLeader(r.id, 'startDate', e.target.value)} placeholder="تاريخ المباشرة" className={inputCls} />
              <input value={r.yInSchool} onChange={(e) => updateLeader(r.id, 'yInSchool', e.target.value)} placeholder="سنوات بالمدرسة" className={inputCls} />
              <input value={r.courseDate} onChange={(e) => updateLeader(r.id, 'courseDate', e.target.value)} placeholder="دورة مديري المدارس" className={inputCls} />
            </div>
          </div>
        ))}
      </div>

      {/* 3. الفصول والطلاب + التربية الخاصة + المكملون */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
          <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">3. بيانات الفصول والطلاب</h3>
          <button type="button" onClick={addGrade} className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer">
            + إضافة صف
          </button>
        </div>
        <div className="space-y-1.5">
          <div className="grid grid-cols-12 gap-1.5 text-[10px] font-semibold text-[#5A6577] dark:text-[#9AA3AF] px-1">
            <span className="col-span-2">الصف</span>
            <span className="col-span-3">الفصول</span>
            <span className="col-span-3">سعوديين</span>
            <span className="col-span-3">غير سعوديين</span>
            <span className="col-span-1" />
          </div>
          {(g.grades || []).map((gr) => (
            <div key={gr.id} className="grid grid-cols-12 gap-1.5 items-center">
              <input value={gr.label} onChange={(e) => updateGrade(gr.id, 'label', e.target.value)} placeholder="الصف" className={`${inputCls} col-span-2 text-center`} />
              <input dir="ltr" value={gr.classes} onChange={(e) => updateGrade(gr.id, 'classes', e.target.value)} placeholder="0" className={`${inputCls} col-span-3 text-center font-mono`} />
              <input dir="ltr" value={gr.saudi} onChange={(e) => updateGrade(gr.id, 'saudi', e.target.value)} placeholder="0" className={`${inputCls} col-span-3 text-center font-mono`} />
              <input dir="ltr" value={gr.nonSaudi} onChange={(e) => updateGrade(gr.id, 'nonSaudi', e.target.value)} placeholder="0" className={`${inputCls} col-span-3 text-center font-mono`} />
              <button type="button" onClick={() => removeGrade(gr.id)} className="col-span-1 text-[#B91C1C] dark:text-[#F87171] text-center cursor-pointer" title="حذف">×</button>
            </div>
          ))}
        </div>

        {/* الصفوف الملحقة (التربية الخاصة) */}
        <div className="pt-2 space-y-1.5">
          <span className="text-[11px] font-semibold text-[#374151] dark:text-[#D1D5DB]">الصفوف الملحقة (التربية الخاصة)</span>
          {['saudi', 'nonSaudi'].map((rowKey) => (
            <div key={rowKey} className="grid grid-cols-4 gap-1.5 items-center">
              <span className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                {rowKey === 'saudi' ? 'سعوديين' : 'غير سعوديين'}
              </span>
              {SPECIAL_ED_LEVELS.map((lvl, idx) => (
                <input
                  key={lvl}
                  value={(g.specialEd?.[rowKey] || [])[idx] || ''}
                  onChange={(e) => updateSpecialEd(rowKey, idx, e.target.value)}
                  placeholder={lvl}
                  className={`${inputCls} text-center`}
                />
              ))}
            </div>
          ))}
        </div>

        {/* المعلمون المكملون */}
        <div className="pt-2 space-y-1.5">
          <span className="text-[11px] font-semibold text-[#374151] dark:text-[#D1D5DB]">المعلمون المكملون بالمدرسة</span>
          {[0, 1].map((idx) => {
            const c = (g.complementary || [])[idx] || { specialty: '', schoolName: '', days: '' };
            return (
              <div key={idx} className="grid grid-cols-3 gap-1.5">
                <input value={c.specialty} onChange={(e) => updateComp(idx, 'specialty', e.target.value)} placeholder="التخصص" className={inputCls} />
                <input value={c.schoolName} onChange={(e) => updateComp(idx, 'schoolName', e.target.value)} placeholder="اسم المدرسة" className={inputCls} />
                <input value={c.days} onChange={(e) => updateComp(idx, 'days', e.target.value)} placeholder="أيام التكميل" className={inputCls} />
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. أعداد المعلمين حسب التخصص */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
          4. بيان بأعداد معلمي المدرسة حسب التخصص
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {(g.specialties || []).map((sp, idx) => (
            <div key={sp.label} className="space-y-0.5">
              <label className="block text-[11px] font-medium text-[#374151] dark:text-[#D1D5DB]">{sp.label}</label>
              <input
                dir="ltr"
                value={sp.count}
                onChange={(e) => updateSpecialty(idx, e.target.value)}
                placeholder="0"
                className={`${inputCls} text-center font-mono`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 5. أعداد شاغلي الوظائف الفنية والإدارية */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5">
          5. بيان بأعداد شاغلي الوظائف الفنية والإدارية
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {STAFF_COUNT_FIELDS.map((f) => (
            <div key={f.key} className="space-y-0.5">
              <label className="block text-[10.5px] font-medium text-[#374151] dark:text-[#D1D5DB] truncate" title={f.label}>
                {f.label}
              </label>
              <input
                dir="ltr"
                value={g.staffCounts?.[f.key] ?? ''}
                onChange={(e) => updateStaffCount(f.key, e.target.value)}
                placeholder="0"
                className={`${inputCls} text-center font-mono`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
