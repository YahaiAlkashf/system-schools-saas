import { useState } from 'react';
import { OPERATIONAL_AXES } from './defaultPlanData';
import GeneralDataFormTab from './GeneralDataFormTab';

const FORM_TABS = [
  { key: 'basic', label: 'النبذة والغلاف', icon: 'info' },
  { key: 'general', label: 'بيانات عامة', icon: 'table_chart' },
  { key: 'adminStaff', label: 'الوظائف الإدارية', icon: 'badge' },
  { key: 'teachers', label: 'المعلمون', icon: 'school' },
  { key: 'identity', label: 'الرؤية والأهداف', icon: 'visibility' },
  { key: 'committee', label: 'لجنة التميز', icon: 'groups' },
  { key: 'swot', label: 'تحليل SWOT', icon: 'analytics' },
  { key: 'goals', label: 'المحاور والبرامج', icon: 'checklist' },
];

const inputCls =
  'w-full bg-[#F7F8FA] dark:bg-[#14171A] border border-[#D4DAE2] dark:border-[#2B3036] rounded-md px-3 py-2 text-xs text-[#1A202C] dark:text-[#ECEFF4] focus:outline-none focus:border-[#1B5E4B] dark:focus:border-[#2D8A6E]';

export default function PlanFormPanel({
  plan,
  onChange,
  onSave,
  saving,
  savingMode,
  formError,
  onSyncTeachers,
  syncingTeachers,
  staffOptions = [],
  onPrintPdf,
  onDownloadWord,
}) {
  const [activeTab, setActiveTab] = useState('basic');
  const [activeAxis, setActiveAxis] = useState('leadership');

  const updateTop = (field, value) => {
    const next = { ...plan, [field]: value };
    if (field === 'academicYear' && (!plan.title || plan.title.startsWith('الخطة التشغيلية للعام الدراسي'))) {
      next.title = `الخطة التشغيلية للعام الدراسي ${value}هـ`;
    }
    onChange(next);
  };

  const updateNested = (section, field, value) => {
    onChange({
      ...plan,
      [section]: {
        ...plan[section],
        [field]: value,
      },
    });
  };

  // Admin Staff & Teachers handlers (shared 8-column structure)
  const handleAddPerson = (listKey, defaults = {}) => {
    onChange({
      ...plan,
      [listKey]: [
        ...(plan[listKey] || []),
        {
          id: `${listKey}-${Date.now()}`,
          name: '',
          civilId: '',
          jobTitle: defaults.jobTitle || 'معلم ممارس',
          currentWork: defaults.currentWork || '',
          specialty: '',
          qualificationDate: '',
          license: 'نعم',
        },
      ],
    });
  };

  const handleUpdatePerson = (listKey, id, field, value) => {
    onChange({
      ...plan,
      [listKey]: (plan[listKey] || []).map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  const handleRemovePerson = (listKey, id) => {
    onChange({
      ...plan,
      [listKey]: (plan[listKey] || []).filter((item) => item.id !== id),
    });
  };

  // Committee handlers
  const handleAddMember = () => {
    const nextId = Date.now();
    onChange({
      ...plan,
      committee: [
        ...(plan.committee || []),
        { id: nextId, name: '', currentJob: '', committeeRole: 'عضو' },
      ],
    });
  };

  const handleUpdateMember = (id, field, value) => {
    onChange({
      ...plan,
      committee: (plan.committee || []).map((m) => (m.id === id ? { ...m, [field]: value } : m)),
    });
  };

  const handleRemoveMember = (id) => {
    onChange({
      ...plan,
      committee: (plan.committee || []).filter((m) => m.id !== id),
    });
  };

  // Goals & Programs handlers
  const currentAxisMeta = OPERATIONAL_AXES.find((a) => a.key === activeAxis);
  const axisGoals = (plan.goals || []).filter((g) => g.axisKey === activeAxis);

  const handleAddGoal = () => {
    const newGoal = {
      id: `g-${Date.now()}`,
      axisKey: activeAxis,
      generalGoal: currentAxisMeta?.defaultGeneralGoal || '',
      operationalGoal: '',
      indicator: '',
      target: '5%',
      baseline: '80%',
      programs: [
        {
          id: `p-${Date.now() + 1}`,
          name: '',
          beneficiaries: 'الطلاب',
          dateFrom: `1/3/${plan.academicYear || '1448'}`,
          dateTo: `1/9/${plan.academicYear || '1448'}`,
          location: 'المدرسة',
          cost: '100 ريال',
          mainExecutor: '',
          supportExecutor: '',
        },
      ],
    };
    onChange({ ...plan, goals: [...(plan.goals || []), newGoal] });
  };

  const handleUpdateGoal = (goalId, field, value) => {
    onChange({
      ...plan,
      goals: (plan.goals || []).map((g) => (g.id === goalId ? { ...g, [field]: value } : g)),
    });
  };

  const handleRemoveGoal = (goalId) => {
    onChange({
      ...plan,
      goals: (plan.goals || []).filter((g) => g.id !== goalId),
    });
  };

  const handleAddProgram = (goalId) => {
    const newProg = {
      id: `p-${Date.now()}`,
      name: '',
      beneficiaries: 'الطلاب',
      dateFrom: `1/3/${plan.academicYear || '1448'}`,
      dateTo: `1/9/${plan.academicYear || '1448'}`,
      location: 'المدرسة',
      cost: '100 ريال',
      mainExecutor: '',
      supportExecutor: '',
    };
    onChange({
      ...plan,
      goals: (plan.goals || []).map((g) =>
        g.id === goalId ? { ...g, programs: [...(g.programs || []), newProg] } : g
      ),
    });
  };

  const handleUpdateProgram = (goalId, progId, field, value) => {
    onChange({
      ...plan,
      goals: (plan.goals || []).map((g) =>
        g.id === goalId
          ? {
              ...g,
              programs: (g.programs || []).map((p) => (p.id === progId ? { ...p, [field]: value } : p)),
            }
          : g
      ),
    });
  };

  const handleRemoveProgram = (goalId, progId) => {
    onChange({
      ...plan,
      goals: (plan.goals || []).map((g) =>
        g.id === goalId
          ? { ...g, programs: (g.programs || []).filter((p) => p.id !== progId) }
          : g
      ),
    });
  };

  return (
    <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg flex flex-col max-h-[calc(100vh-11rem)]">
      <datalist id="op-school-staff-names">
        {staffOptions.map((s) => (
          <option key={s.id} value={s.name}>
            {s.role}
          </option>
        ))}
      </datalist>

      {/* Section Tabs */}
      <div className="px-3 pt-3 pb-2 border-b border-[#E2E6EC] dark:border-[#2B3036] flex items-center gap-1.5 overflow-x-auto shrink-0">
        {FORM_TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                active
                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                  : 'bg-[#F7F8FA] dark:bg-[#22272C] text-[#5A6577] dark:text-[#9AA3AF] hover:bg-[#ECEFF3] dark:hover:bg-[#2B3138]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Body */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        {formError && (
          <div className="px-3.5 py-2.5 rounded-md bg-[#FEF2F2] dark:bg-[#3B1F22] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#B91C1C] dark:text-[#FCA5A5] font-medium">
            {formError}
          </div>
        )}

        {/* TAB 1: Basic & School Profile */}
        {activeTab === 'basic' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                  العام الدراسي (هجري) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={plan.academicYear}
                  onChange={(e) => updateTop('academicYear', e.target.value)}
                  placeholder="1448"
                  className={`${inputCls} text-left font-mono`}
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                  عنوان الخطة <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={plan.title}
                  onChange={(e) => updateTop('title', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-1.5 pt-1">
              نبذة وبيانات المدرسة
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">اسم المدرسة</label>
                <input
                  type="text"
                  value={plan.schoolInfo.schoolName}
                  onChange={(e) => updateNested('schoolInfo', 'schoolName', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الإدارة التعليمية</label>
                <input
                  type="text"
                  value={plan.schoolInfo.regionName}
                  onChange={(e) => updateNested('schoolInfo', 'regionName', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">مدير المدرسة</label>
                <input
                  type="text"
                  value={plan.schoolInfo.principalName}
                  onChange={(e) => updateNested('schoolInfo', 'principalName', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">المرحلة الدراسية</label>
                <input
                  type="text"
                  value={plan.schoolInfo.stage}
                  onChange={(e) => updateNested('schoolInfo', 'stage', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">سنة التأسيس</label>
                <input
                  type="text"
                  value={plan.schoolInfo.foundedYear}
                  onChange={(e) => updateNested('schoolInfo', 'foundedYear', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الموقع</label>
                <input
                  type="text"
                  value={plan.schoolInfo.location}
                  onChange={(e) => updateNested('schoolInfo', 'location', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">نوع المبنى</label>
                <input
                  type="text"
                  value={plan.schoolInfo.buildingType}
                  onChange={(e) => updateNested('schoolInfo', 'buildingType', e.target.value)}
                  placeholder="حكومي / مستأجر"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الرقم الوزاري للمدرسة</label>
                <input
                  type="text"
                  dir="ltr"
                  value={plan.schoolInfo.ministryNumber}
                  onChange={(e) => updateNested('schoolInfo', 'ministryNumber', e.target.value)}
                  placeholder="90399"
                  className={`${inputCls} text-left font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">عدد الطلاب</label>
                <input
                  type="text"
                  dir="ltr"
                  value={plan.schoolInfo.studentsCount}
                  onChange={(e) => updateNested('schoolInfo', 'studentsCount', e.target.value)}
                  className={`${inputCls} text-left font-mono`}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">عدد الفصول</label>
                <input
                  type="text"
                  dir="ltr"
                  value={plan.schoolInfo.classesCount}
                  onChange={(e) => updateNested('schoolInfo', 'classesCount', e.target.value)}
                  className={`${inputCls} text-left font-mono`}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">عدد المعلمين</label>
                <input
                  type="text"
                  dir="ltr"
                  value={plan.schoolInfo.teachersCount}
                  onChange={(e) => updateNested('schoolInfo', 'teachersCount', e.target.value)}
                  className={`${inputCls} text-left font-mono`}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                أسماء المدارس في الترويسة <span className="text-[10px] font-normal text-[#5A6577]">(كل مدرسة في سطر)</span>
              </label>
              <textarea
                rows={2}
                value={plan.schoolInfo.headerSchoolNames || ''}
                onChange={(e) => updateNested('schoolInfo', 'headerSchoolNames', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">البُعد عن إدارة التعليم</label>
                <input
                  type="text"
                  value={plan.schoolInfo.distanceToOffice}
                  onChange={(e) => updateNested('schoolInfo', 'distanceToOffice', e.target.value)}
                  placeholder="مثال: 60 كيلو"
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">أقرب مدرسة</label>
                <input
                  type="text"
                  value={plan.schoolInfo.nearestSchool}
                  onChange={(e) => updateNested('schoolInfo', 'nearestSchool', e.target.value)}
                  placeholder="مثال: مدرسة المحلة 3 كيلو"
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB: General Data (بيانات عامة عن المدرسة - الجداول الخمسة) */}
        {activeTab === 'general' && (
          <GeneralDataFormTab
            generalData={plan.generalData}
            onChange={(nextGeneral) => onChange({ ...plan, generalData: nextGeneral })}
          />
        )}

        {/* TAB: Admin Staff (بيانات شاغلي الوظائف الإدارية بالمدرسة) */}
        {activeTab === 'adminStaff' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                بيانات شاغلي الوظائف الإدارية بالمدرسة ({(plan.adminStaff || []).length})
              </h3>
              <button
                type="button"
                onClick={() => handleAddPerson('adminStaff', { jobTitle: 'مساعد إداري ممارس', currentWork: 'مساعد إداري' })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">person_add</span>
                <span>إضافة إداري</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(plan.adminStaff || []).map((person, idx) => (
                <div
                  key={person.id}
                  className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#5A6577] dark:text-[#9AA3AF]">
                    <span>إداري #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePerson('adminStaff', person.id)}
                      className="text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      list="op-school-staff-names"
                      value={person.name}
                      onChange={(e) => handleUpdatePerson('adminStaff', person.id, 'name', e.target.value)}
                      placeholder="الاسم"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={person.civilId}
                      onChange={(e) => handleUpdatePerson('adminStaff', person.id, 'civilId', e.target.value)}
                      placeholder="السجل المدني (10XXXXXXXX)"
                      className={`${inputCls} text-left font-mono`}
                    />
                    <input
                      type="text"
                      value={person.jobTitle}
                      onChange={(e) => handleUpdatePerson('adminStaff', person.id, 'jobTitle', e.target.value)}
                      placeholder="الوظيفة (مثال: معلم ممارس / مساعد إداري)"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={person.currentWork}
                      onChange={(e) => handleUpdatePerson('adminStaff', person.id, 'currentWork', e.target.value)}
                      placeholder="العمل الحالي بالمدرسة (مثال: مدير / وكيل / سكرتير)"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={person.specialty}
                      onChange={(e) => handleUpdatePerson('adminStaff', person.id, 'specialty', e.target.value)}
                      placeholder="التخصص"
                      className={inputCls}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={person.qualificationDate}
                        onChange={(e) => handleUpdatePerson('adminStaff', person.id, 'qualificationDate', e.target.value)}
                        placeholder="تاريخ المؤهل (1429)"
                        className={`${inputCls} text-left font-mono`}
                      />
                      <select
                        value={person.license}
                        onChange={(e) => handleUpdatePerson('adminStaff', person.id, 'license', e.target.value)}
                        className={inputCls}
                      >
                        <option value="نعم">الرخصة: نعم</option>
                        <option value="لا">الرخصة: لا</option>
                        <option value="--">الرخصة: --</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: Teachers (بيانات معلمي المدرسة) */}
        {activeTab === 'teachers' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                بيانات معلمي المدرسة ({(plan.teachers || []).length})
              </h3>
              <div className="flex items-center gap-2">
                {onSyncTeachers && (
                  <button
                    type="button"
                    disabled={syncingTeachers}
                    onClick={onSyncTeachers}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] hover:bg-[#F3F5F7] dark:hover:bg-[#252A30] text-[#374151] dark:text-[#D1D5DB] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[15px]">sync</span>
                    <span>{syncingTeachers ? 'جاري الجلب...' : 'تحديث من منسوبي المدرسة'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleAddPerson('teachers', { jobTitle: 'معلم ممارس', currentWork: 'معلم' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">person_add</span>
                  <span>إضافة معلم</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {(plan.teachers || []).map((person, idx) => (
                <div
                  key={person.id}
                  className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#5A6577] dark:text-[#9AA3AF]">
                    <span>معلم #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePerson('teachers', person.id)}
                      className="text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      list="op-school-staff-names"
                      value={person.name}
                      onChange={(e) => handleUpdatePerson('teachers', person.id, 'name', e.target.value)}
                      placeholder="الاسم"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={person.civilId}
                      onChange={(e) => handleUpdatePerson('teachers', person.id, 'civilId', e.target.value)}
                      placeholder="السجل المدني (10XXXXXXXX)"
                      className={`${inputCls} text-left font-mono`}
                    />
                    <input
                      type="text"
                      value={person.jobTitle}
                      onChange={(e) => handleUpdatePerson('teachers', person.id, 'jobTitle', e.target.value)}
                      placeholder="الوظيفة (معلم ممارس / متقدم / خبير)"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={person.currentWork}
                      onChange={(e) => handleUpdatePerson('teachers', person.id, 'currentWork', e.target.value)}
                      placeholder="العمل الحالي بالمدرسة (معلم / صعوبات تعلم)"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={person.specialty}
                      onChange={(e) => handleUpdatePerson('teachers', person.id, 'specialty', e.target.value)}
                      placeholder="التخصص (رياضيات / لغة عربية / علوم...)"
                      className={inputCls}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        value={person.qualificationDate}
                        onChange={(e) => handleUpdatePerson('teachers', person.id, 'qualificationDate', e.target.value)}
                        placeholder="تاريخ المؤهل (1425)"
                        className={`${inputCls} text-left font-mono`}
                      />
                      <select
                        value={person.license}
                        onChange={(e) => handleUpdatePerson('teachers', person.id, 'license', e.target.value)}
                        className={inputCls}
                      >
                        <option value="نعم">الرخصة: نعم</option>
                        <option value="لا">الرخصة: لا</option>
                        <option value="--">الرخصة: --</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Vision, Mission, Values & Sources */}
        {activeTab === 'identity' && (
          <div className="space-y-3.5">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                أهداف التعليم في المرحلة الابتدائية <span className="text-[10px] font-normal text-[#5A6577]">(كل هدف في سطر)</span>
              </label>
              <textarea
                rows={4}
                value={plan.identity.primaryGoals || ''}
                onChange={(e) => updateNested('identity', 'primaryGoals', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                أهداف التعليم في المرحلة المتوسطة <span className="text-[10px] font-normal text-[#5A6577]">(كل هدف في سطر)</span>
              </label>
              <textarea
                rows={4}
                value={plan.identity.intermediateGoals || ''}
                onChange={(e) => updateNested('identity', 'intermediateGoals', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الرؤية</label>
              <textarea
                rows={2}
                value={plan.identity.vision}
                onChange={(e) => updateNested('identity', 'vision', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الرسالة</label>
              <textarea
                rows={4}
                value={plan.identity.mission}
                onChange={(e) => updateNested('identity', 'mission', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">القيم</label>
              <input
                type="text"
                value={plan.identity.values}
                onChange={(e) => updateNested('identity', 'values', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                مصادر الخطة <span className="text-[10px] font-normal text-[#5A6577]">(كل مصدر في سطر)</span>
              </label>
              <textarea
                rows={5}
                value={plan.identity.sources}
                onChange={(e) => updateNested('identity', 'sources', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">
                مجالات الخطة <span className="text-[10px] font-normal text-[#5A6577]">(كل مجال في سطر)</span>
              </label>
              <textarea
                rows={3}
                value={plan.identity.domains}
                onChange={(e) => updateNested('identity', 'domains', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {/* TAB 3: Excellence Committee */}
        {activeTab === 'committee' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                فريق إعداد الخطة (لجنة التميز)
              </h3>
              <button
                type="button"
                onClick={handleAddMember}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] text-[11px] font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">person_add</span>
                <span>إضافة عضو</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(plan.committee || []).map((member, idx) => (
                <div
                  key={member.id}
                  className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#5A6577] dark:text-[#9AA3AF]">
                    <span>عضو #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.id)}
                      className="text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      list="op-school-staff-names"
                      value={member.name}
                      onChange={(e) => handleUpdateMember(member.id, 'name', e.target.value)}
                      placeholder="الاسم"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={member.currentJob}
                      onChange={(e) => handleUpdateMember(member.id, 'currentJob', e.target.value)}
                      placeholder="الوظيفة الحالية"
                      className={inputCls}
                    />
                    <input
                      type="text"
                      value={member.committeeRole}
                      onChange={(e) => handleUpdateMember(member.id, 'committeeRole', e.target.value)}
                      placeholder="العمل باللجنة"
                      className={inputCls}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SWOT Analysis */}
        {activeTab === 'swot' && (
          <div className="space-y-3.5">
            <p className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
              اكتب كل بند في سطر منفصل ليظهر بشكل منسق داخل جدول تحليل واقع المدرسة (SWOT).
            </p>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#1B5E4B] dark:text-[#7AC7AE]">نقاط القوة</label>
              <textarea
                rows={4}
                value={plan.swot.strengths}
                onChange={(e) => updateNested('swot', 'strengths', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#92400E] dark:text-[#FCD34D]">نقاط الضعف</label>
              <textarea
                rows={4}
                value={plan.swot.weaknesses}
                onChange={(e) => updateNested('swot', 'weaknesses', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]">الفرص</label>
              <textarea
                rows={3}
                value={plan.swot.opportunities}
                onChange={(e) => updateNested('swot', 'opportunities', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#B91C1C] dark:text-[#F87171]">التهديدات</label>
              <textarea
                rows={3}
                value={plan.swot.threats}
                onChange={(e) => updateNested('swot', 'threats', e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {/* TAB 5: Operational Axes, Goals & Programs */}
        {activeTab === 'goals' && (
          <div className="space-y-4">
            {/* Axis Selector Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {OPERATIONAL_AXES.map((axis) => {
                const active = activeAxis === axis.key;
                const count = (plan.goals || []).filter((g) => g.axisKey === axis.key).length;
                return (
                  <button
                    key={axis.key}
                    type="button"
                    onClick={() => setActiveAxis(axis.key)}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EEF5F2] dark:bg-[#1F332C] text-[#1B5E4B] dark:text-[#7AC7AE] border border-[#1B5E4B]/40 dark:border-[#2D8A6E]'
                        : 'bg-[#F7F8FA] dark:bg-[#22272C] text-[#5A6577] dark:text-[#9AA3AF] border border-transparent'
                    }`}
                  >
                    {axis.title} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                أهداف وبرامج محور: {currentAxisMeta?.title}
              </h3>
              <button
                type="button"
                onClick={handleAddGoal}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-[11px] font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">add</span>
                <span>إضافة هدف تشغيلي</span>
              </button>
            </div>

            {axisGoals.length === 0 ? (
              <div className="p-6 text-center rounded-md border border-dashed border-[#D4DAE2] dark:border-[#2B3036] text-xs text-[#5A6577] dark:text-[#9AA3AF]">
                لا توجد أهداف في هذا المحور حالياً. اضغط «إضافة هدف تشغيلي».
              </div>
            ) : (
              <div className="space-y-4">
                {axisGoals.map((goal, gIdx) => (
                  <div
                    key={goal.id}
                    className="p-3.5 rounded-lg border border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA]/60 dark:bg-[#14171A] space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2">
                      <span className="text-xs font-bold text-[#1B5E4B] dark:text-[#7AC7AE]">
                        الهدف التشغيلي #{gIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveGoal(goal.id)}
                        className="text-[11px] font-semibold text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
                      >
                        حذف الهدف
                      </button>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={goal.generalGoal}
                        onChange={(e) => handleUpdateGoal(goal.id, 'generalGoal', e.target.value)}
                        placeholder="الهدف العام"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={goal.operationalGoal}
                        onChange={(e) => handleUpdateGoal(goal.id, 'operationalGoal', e.target.value)}
                        placeholder="الهدف التشغيلي"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={goal.indicator}
                        onChange={(e) => handleUpdateGoal(goal.id, 'indicator', e.target.value)}
                        placeholder="المؤشر"
                        className={inputCls}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={goal.target}
                          onChange={(e) => handleUpdateGoal(goal.id, 'target', e.target.value)}
                          placeholder="المستهدف (مثال: 5%)"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={goal.baseline}
                          onChange={(e) => handleUpdateGoal(goal.id, 'baseline', e.target.value)}
                          placeholder="خط الأساس (مثال: 85%)"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    {/* Programs inside goal */}
                    <div className="space-y-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#374151] dark:text-[#D1D5DB]">
                          البرامج التنفيذية ({goal.programs?.length || 0})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddProgram(goal.id)}
                          className="text-[11px] font-semibold text-[#1B5E4B] dark:text-[#7AC7AE] hover:underline cursor-pointer"
                        >
                          + إضافة برنامج
                        </button>
                      </div>

                      {(goal.programs || []).map((prog, pIdx) => (
                        <div
                          key={prog.id}
                          className="p-2.5 rounded-md bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] space-y-2"
                        >
                          <div className="flex items-center justify-between text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
                            <span className="font-semibold">برنامج #{pIdx + 1}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveProgram(goal.id, prog.id)}
                              className="text-[#B91C1C] dark:text-[#F87171] hover:underline cursor-pointer"
                            >
                              حذف
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={prog.name}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'name', e.target.value)}
                              placeholder="اسم البرنامج"
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={prog.beneficiaries}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'beneficiaries', e.target.value)}
                              placeholder="المستهدفون"
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={prog.dateFrom}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'dateFrom', e.target.value)}
                              placeholder="من تاريخ"
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={prog.dateTo}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'dateTo', e.target.value)}
                              placeholder="إلى تاريخ"
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={prog.location}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'location', e.target.value)}
                              placeholder="مكان التنفيذ"
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={prog.cost}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'cost', e.target.value)}
                              placeholder="التكلفة"
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={prog.mainExecutor}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'mainExecutor', e.target.value)}
                              placeholder="جهة التنفيذ الرئيسية"
                              className={inputCls}
                            />
                            <input
                              type="text"
                              value={prog.supportExecutor}
                              onChange={(e) => handleUpdateProgram(goal.id, prog.id, 'supportExecutor', e.target.value)}
                              placeholder="جهة التنفيذ المساندة"
                              className={inputCls}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons Footer */}
      <div className="p-3.5 border-t border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#22272C] rounded-b-lg space-y-2 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave('approved')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#1B5E4B] hover:bg-[#144839] dark:bg-[#2D8A6E] dark:hover:bg-[#24725A] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[17px]">verified</span>
            <span>{saving && savingMode === 'approved' ? 'جاري الاعتماد...' : 'حفظ واعتماد الخطة'}</span>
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
