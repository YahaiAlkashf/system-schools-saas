import { useState } from 'react';
import axios from 'axios';
import {
  CalendarDaysIcon,
  ClockIcon,
  EyeIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import ClassroomTimetableTab from '../../PrincipalDashboard/Timetable/ClassroomTimetableTab';
import TeacherTimetableTab from '../../PrincipalDashboard/Timetable/TeacherTimetableTab';
import MasterTimetableTab from '../../PrincipalDashboard/Timetable/MasterTimetableTab';
import WaitingSubstitutionTab from '../../PrincipalDashboard/Timetable/WaitingSubstitutionTab';
import DailyDutyTab from '../../PrincipalDashboard/Timetable/DailyDutyTab';
import DailyScheduleMonitorTab from './DailyScheduleMonitorTab';

const TABS = [
  { id: 'daily_monitor', label: 'متابعة الجدول اليومي', icon: EyeIcon },
  { id: 'waiting', label: 'توزيع حصص الانتظار الذكي', icon: ClockIcon },
  { id: 'duty', label: 'المناوبة والإشراف اليومي', icon: ShieldCheckIcon },
  { id: 'classroom', label: 'جدول الفصل', icon: CalendarDaysIcon },
  { id: 'teacher', label: 'جدول المعلم والنصاب', icon: UserGroupIcon },
  { id: 'master', label: 'الجدول المدرسي العام', icon: Squares2X2Icon },
];

export default function VpTimetableWorkspace({ initialData, schoolName }) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState('daily_monitor');
  const [selectedClassroomId, setSelectedClassroomId] = useState(
    initialData.classrooms?.[0]?.id || null
  );

  const handleWaitingDateChange = async (newDate) => {
    setData((prev) => ({ ...prev, waiting_date: newDate }));
    try {
      const res = await axios.get('/vice-principal/timetable', {
        params: { waiting_date: newDate },
        headers: { Accept: 'application/json' },
      });
      setData(res.data);
    } catch {
      // keep local date state
    }
  };

  const noop = () => {};

  return (
    <div className="space-y-5">
      <div className="no-print">
        <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
          الجدول المدرسي وحصص الانتظار اليومية
        </h1>
        <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
          توزيع حصص الانتظار اليومية بعدالة وطباعة الكشف الرسمي، واستعراض جداول الفصول والمعلمين.
        </p>
      </div>

      {/* Tabs */}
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

      {activeTab === 'daily_monitor' && (
        <DailyScheduleMonitorTab initialDate={data.waiting_date} />
      )}

      {activeTab === 'waiting' && (
        <WaitingSubstitutionTab
          teachers={data.teachers}
          waitings={data.waitings}
          waitingDate={data.waiting_date}
          schoolName={schoolName}
          onDateChange={handleWaitingDateChange}
          onDataUpdated={setData}
          apiBase="/vice-principal/timetable"
        />
      )}

      {activeTab === 'duty' && (
        <DailyDutyTab
          teachers={data.teachers}
          dailyDuties={data.daily_duties}
          dutySlots={data.duty_slots}
          schoolName={schoolName}
          apiBase="/vice-principal/timetable"
          onDataUpdated={setData}
        />
      )}

      {activeTab === 'classroom' && (
        <ClassroomTimetableTab
          classrooms={data.classrooms}
          selectedClassroomId={selectedClassroomId}
          onSelectClassroom={setSelectedClassroomId}
          entries={data.entries}
          schoolName={schoolName}
          onClickSlot={noop}
        />
      )}

      {activeTab === 'teacher' && (
        <TeacherTimetableTab
          teachers={data.teachers}
          entries={data.entries}
          schoolName={schoolName}
        />
      )}

      {activeTab === 'master' && (
        <MasterTimetableTab
          classrooms={data.classrooms}
          entries={data.entries}
          schoolName={schoolName}
          onClickSlot={noop}
        />
      )}
    </div>
  );
}
