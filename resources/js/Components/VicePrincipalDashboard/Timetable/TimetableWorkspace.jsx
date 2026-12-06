import { useState } from 'react';
import axios from 'axios';
import { usePage } from '@inertiajs/react';
import {
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import ClassroomTimetableTab from '../../PrincipalDashboard/Timetable/ClassroomTimetableTab';
import TeacherTimetableTab from '../../PrincipalDashboard/Timetable/TeacherTimetableTab';
import WaitingSubstitutionTab from '../../PrincipalDashboard/Timetable/WaitingSubstitutionTab';
import AbsenceLogPanel from './AbsenceLogPanel';

const TABS = [
  { id: 'classroom', label: 'جدول الفصل', icon: CalendarDaysIcon },
  { id: 'teacher', label: 'جدول المعلم والنصاب', icon: UserGroupIcon },
  { id: 'absences', label: 'غياب وتأخر المعلمين', icon: ClipboardDocumentListIcon },
  { id: 'waiting', label: 'توزيع حصص الانتظار', icon: ClockIcon },
];

export default function TimetableWorkspace({ initialData, schoolName, absenceTypes, baseUrl }) {
  const { auth } = usePage().props;
  const branding = auth?.branding || {};

  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState('classroom');
  const [selectedClassroomId, setSelectedClassroomId] = useState(initialData.classrooms?.[0]?.id || null);
  const [toast, setToast] = useState(null);
  const [loadingDate, setLoadingDate] = useState(false);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const applyPayload = (payload) => {
    setData(payload);

    if (payload.classrooms?.length && !payload.classrooms.some((c) => c.id === selectedClassroomId)) {
      setSelectedClassroomId(payload.classrooms[0].id);
    }
  };

  const handleDateChange = async (newDate) => {
    setData((prev) => ({ ...prev, waiting_date: newDate }));
    setLoadingDate(true);

    try {
      const res = await axios.get(baseUrl, {
        params: { waiting_date: newDate },
        headers: { Accept: 'application/json' },
      });
      applyPayload(res.data);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر تحميل بيانات هذا التاريخ.');
    } finally {
      setLoadingDate(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            الجدول المدرسي وحصص الانتظار
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            عرض جداول الفصول والمعلمين، تسجيل غياب أو تأخر المعلم، وإسناد حصص الانتظار للمعلمين الفارغين بعدالة، مع
            طباعة كشف الانتظار اليومي.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF]">تاريخ العمل</label>
          <input
            type="date"
            value={data.waiting_date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs font-semibold"
          />
          {loadingDate && <span className="text-[11px] text-[#5A6577]">جاري التحميل...</span>}
        </div>
      </div>

      {/* Quick KPI Strip */}
      <div className="no-print grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">عدد الفصول</div>
          <div className="text-lg font-extrabold text-[#1F3A5F] dark:text-[#93C5FD]">{data.classrooms.length}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">الحصص الموزّعة</div>
          <div className="text-lg font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">{data.entries.length}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">المعلمون</div>
          <div className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">{data.teachers.length}</div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">غياب وتأخر ({data.waiting_date})</div>
          <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
            {(data.absences || []).length}
          </div>
        </div>
      </div>

      {toast && (
        <div
          className={`no-print p-3 rounded-md text-xs font-semibold border ${
            toast.type === 'success'
              ? 'bg-[#EEF5F2] dark:bg-[#1F332C] border-[#B7DFCF] text-[#1B5E4B] dark:text-[#7AC7AE]'
              : 'bg-[#FEF2F2] dark:bg-[#3B1F22] border-[#FECACA] text-[#B91C1C] dark:text-[#FCA5A5]'
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Tabs Bar */}
      <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white'
                  : 'bg-white dark:bg-[#1C2024] text-[#4A5568] dark:text-[#9AA3AF] border border-[#E2E6EC] dark:border-[#2B3036] hover:bg-[#F7F8FA]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'classroom' && (
        <ClassroomTimetableTab
          classrooms={data.classrooms}
          selectedClassroomId={selectedClassroomId}
          onSelectClassroom={setSelectedClassroomId}
          entries={data.entries}
          schoolName={schoolName}
          readOnly
        />
      )}

      {activeTab === 'teacher' && (
        <TeacherTimetableTab teachers={data.teachers} entries={data.entries} schoolName={schoolName} />
      )}

      {activeTab === 'absences' && (
        <AbsenceLogPanel
          teachers={data.teachers}
          absences={data.absences || []}
          absenceDate={data.waiting_date}
          absenceTypes={absenceTypes}
          baseUrl={baseUrl}
          onDateChange={handleDateChange}
          onDataUpdated={applyPayload}
          showToast={showToast}
        />
      )}

      {activeTab === 'waiting' && (
        <WaitingSubstitutionTab
          teachers={data.teachers}
          waitings={data.waitings}
          waitingDate={data.waiting_date}
          schoolName={schoolName}
          onDateChange={handleDateChange}
          onDataUpdated={applyPayload}
          baseUrl={baseUrl}
          signatureLabel="توقيع وكيل المدرسة"
          signatureSrc={auth?.user?.signature_data || null}
          stampSrc={branding.stamp_data_uri || null}
        />
      )}
    </div>
  );
}
