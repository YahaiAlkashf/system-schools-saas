import { confirmDialog } from '../../../Context/ConfirmContext';
import { useState } from 'react';
import axios from 'axios';
import {
  ArrowPathIcon,
  BellAlertIcon,
  CalendarDaysIcon,
  ClockIcon,
  EyeIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon,
  TrashIcon,
  UserGroupIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import ClassroomTimetableTab from './ClassroomTimetableTab';
import TeacherTimetableTab from './TeacherTimetableTab';
import MasterTimetableTab from './MasterTimetableTab';
import WaitingSubstitutionTab from './WaitingSubstitutionTab';
import BellAndGeneratorTab from './BellAndGeneratorTab';
import DailyDutyTab from './DailyDutyTab';
import PeriodWhatsAppAlertsTab from './PeriodWhatsAppAlertsTab';
import ClassroomVisitsTab from './ClassroomVisitsTab';
import EditSlotModal from './EditSlotModal';
import AiTimetableModal from './AiTimetableModal';
import DailyScheduleMonitorTab from '../../VicePrincipalDashboard/Timetable/DailyScheduleMonitorTab';

const TABS = [
  { id: 'daily_monitor', label: 'متابعة الجدول اليومي', icon: EyeIcon },
  { id: 'classroom', label: 'جدول الفصل', icon: CalendarDaysIcon },
  { id: 'teacher', label: 'جدول المعلم والنصاب', icon: UserGroupIcon },
  { id: 'master', label: 'الجدول المدرسي العام', icon: Squares2X2Icon },
  { id: 'waiting', label: 'توزيع حصص الانتظار', icon: ClockIcon },
  { id: 'duty', label: 'المناوبة والإشراف اليومي', icon: ShieldCheckIcon },
  { id: 'class_visits', label: 'الزيارات الصفية (المدير والوكيل)', icon: CalendarDaysIcon },
  { id: 'whatsapp_alerts', label: 'تنبيهات الحصص (واتساب)', icon: BellAlertIcon },
  { id: 'bell_generator', label: 'أوقات الدوام والتوليد التلقائي', icon: SparklesIcon },
];

export default function TimetableWorkspace({ initialData, schoolName }) {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState('daily_monitor');
  const [selectedClassroomId, setSelectedClassroomId] = useState(
    initialData.classrooms?.[0]?.id || null
  );
  const [activeSlot, setActiveSlot] = useState(null);
  const [slotSaving, setSlotSaving] = useState(false);
  const [slotError, setSlotError] = useState('');

  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState(null);

  // Add Classroom Modal state
  const [showAddClass, setShowAddClass] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('');
  const [newClassPeriods, setNewClassPeriods] = useState(7);
  const [addingClass, setAddingClass] = useState(false);
  const [addClassError, setAddClassError] = useState('');

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const applyPayload = (payload) => {
    setData(payload);
    if (
      payload.classrooms?.length &&
      !payload.classrooms.some((c) => c.id === selectedClassroomId)
    ) {
      setSelectedClassroomId(payload.classrooms[0].id);
    }
  };

  const handleSyncClassrooms = async () => {
    setSyncing(true);
    try {
      const res = await axios.post('/principal/timetable/classrooms/sync-from-students');
      applyPayload(res.data.data);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر استيراد الفصول.');
    } finally {
      setSyncing(false);
    }
  };

  const handleAddClassroom = async (e) => {
    e.preventDefault();
    setAddingClass(true);
    setAddClassError('');
    try {
      const res = await axios.post('/principal/timetable/classrooms', {
        name: newClassName,
        grade: newClassGrade || null,
        periods_per_day: Number(newClassPeriods),
      });
      applyPayload(res.data.data);
      setNewClassName('');
      setNewClassGrade('');
      setNewClassPeriods(7);
      setShowAddClass(false);
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setAddClassError(firstErr || err.response?.data?.message || 'تعذر إضافة الفصل.');
    } finally {
      setAddingClass(false);
    }
  };

  const handleDeleteClassroom = async (classroom) => {
    if (!(await confirmDialog(`هل أنت متأكد من حذف فصل (${classroom.name}) وجميع حصصه؟`))) return;
    try {
      const res = await axios.delete(`/principal/timetable/classrooms/${classroom.id}`);
      applyPayload(res.data.data);
      showToast('success', res.data.message);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'تعذر حذف الفصل.');
    }
  };

  const handleSaveSlot = async (payload) => {
    setSlotSaving(true);
    setSlotError('');
    try {
      const res = await axios.post('/principal/timetable/entries', payload);
      applyPayload(res.data.data);
      setActiveSlot(null);
      showToast('success', res.data.message);
    } catch (err) {
      const firstErr = Object.values(err.response?.data?.errors || {})[0]?.[0];
      setSlotError(firstErr || err.response?.data?.message || 'تعذر حفظ الحصة.');
    } finally {
      setSlotSaving(false);
    }
  };

  const handleDeleteSlot = async (entryId) => {
    if (!(await confirmDialog('هل أنت متأكد من حذف هذه الحصة من الجدول الدراسي؟'))) return;
    setSlotSaving(true);
    setSlotError('');
    try {
      const res = await axios.delete(`/principal/timetable/entries/${entryId}`);
      applyPayload(res.data.data);
      setActiveSlot(null);
      showToast('success', res.data.message);
    } catch (err) {
      setSlotError(err.response?.data?.message || 'تعذر تفريغ الحصة.');
    } finally {
      setSlotSaving(false);
    }
  };

  const handleWaitingDateChange = async (newDate) => {
    setData((prev) => ({ ...prev, waiting_date: newDate }));
    try {
      const res = await axios.get('/principal/timetable', {
        params: { waiting_date: newDate },
        headers: { Accept: 'application/json' },
      });
      applyPayload(res.data);
    } catch {
      // keep local date state
    }
  };

  const activeClassroomObj = data.classrooms.find((c) => c.id === selectedClassroomId);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            الجدول المدرسي التفاعلي وحصص الانتظار
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF]">
            بناء الجداول الأسبوعية مع منع التعارض تلقائياً، متابعة نصاب المعلمين، وتوزيع الانتظار بعدالة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAiModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-gradient-to-l from-[#1B5E4B] to-emerald-600 hover:opacity-95 text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <SparklesIcon className="w-4 h-4" />
            <span>اقتراح الجدول بالذكاء الاصطناعي</span>
          </button>

          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncClassrooms}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#1C2024] text-xs font-semibold text-[#1A202C] dark:text-[#ECEFF4] hover:bg-[#F7F8FA] cursor-pointer disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>استيراد الفصول من الطلاب</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddClass(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>إضافة فصل</span>
          </button>
        </div>
      </div>

      {/* Quick KPI Strip */}
      <div className="no-print grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">عدد الفصول</div>
          <div className="text-lg font-extrabold text-[#1F3A5F] dark:text-[#93C5FD]">
            {data.classrooms.length}
          </div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">الحصص الموزّعة</div>
          <div className="text-lg font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
            {data.entries.length}
          </div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">المعلمون</div>
          <div className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            {data.teachers.length}
          </div>
        </div>
        <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3">
          <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF]">
            انتظار تاريخ ({data.waiting_date})
          </div>
          <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
            {data.waitings.length}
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
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2">
        <div className="flex flex-wrap items-center gap-1.5">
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

        {activeTab === 'classroom' && activeClassroomObj && (
          <button
            type="button"
            onClick={() => handleDeleteClassroom(activeClassroomObj)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-[#B91C1C] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
          >
            <TrashIcon className="w-3.5 h-3.5" />
            <span>حذف فصل ({activeClassroomObj.name})</span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'daily_monitor' && (
        <DailyScheduleMonitorTab
          initialDate={data.waiting_date}
          apiBase="/principal/absence-inquiries"
          isPrincipal
        />
      )}

      {activeTab === 'classroom' && (
        <ClassroomTimetableTab
          classrooms={data.classrooms}
          selectedClassroomId={selectedClassroomId}
          onSelectClassroom={setSelectedClassroomId}
          entries={data.entries}
          schoolName={schoolName}
          onClickSlot={(slot) => {
            setSlotError('');
            setActiveSlot(slot);
          }}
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
          onClickSlot={(slot) => {
            setSlotError('');
            setActiveSlot(slot);
          }}
        />
      )}

      {activeTab === 'waiting' && (
        <WaitingSubstitutionTab
          teachers={data.teachers}
          classrooms={data.classrooms}
          waitings={data.waitings}
          waitingDate={data.waiting_date}
          schoolName={schoolName}
          onDateChange={handleWaitingDateChange}
          onDataUpdated={applyPayload}
        />
      )}

      {activeTab === 'class_visits' && (
        <ClassroomVisitsTab
          teachers={data.teachers}
          classrooms={data.classrooms}
        />
      )}

      {activeTab === 'whatsapp_alerts' && (
        <PeriodWhatsAppAlertsTab
          bellSchedule={data.bell_schedule}
          onSaved={(updatedBell) => setData((prev) => ({ ...prev, bell_schedule: updatedBell }))}
        />
      )}

      {activeTab === 'duty' && (
        <DailyDutyTab
          teachers={data.teachers}
          dailyDuties={data.daily_duties}
          dutySlots={data.duty_slots}
          schoolName={schoolName}
          apiBase="/principal/timetable"
          onDataUpdated={applyPayload}
          onNotify={showToast}
        />
      )}

      {activeTab === 'bell_generator' && (
        <BellAndGeneratorTab
          bellSchedule={data.bell_schedule}
          seasonPresets={data.season_presets}
          stagePlans={data.stage_plans}
          classroomsCount={data.classrooms?.length || 0}
          onDataUpdated={applyPayload}
          onNotify={showToast}
        />
      )}

      {/* Edit Slot Modal */}
      <EditSlotModal
        slot={activeSlot}
        teachers={data.teachers}
        entries={data.entries}
        saving={slotSaving}
        error={slotError}
        onSave={handleSaveSlot}
        onDelete={handleDeleteSlot}
        onClose={() => setActiveSlot(null)}
      />

      {/* Add Classroom Modal */}
      {showAddClass && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg w-full max-w-sm p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
              <h3 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">إضافة فصل جديد للجدول</h3>
              <button type="button" onClick={() => setShowAddClass(false)} className="text-[#7A869A] cursor-pointer">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddClassroom} className="space-y-3">
              {addClassError && (
                <div className="p-2.5 rounded-md bg-[#FEF2F2] text-[#B91C1C] text-xs font-semibold">
                  {addClassError}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold mb-1">اسم الفصل *</label>
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="مثال: أول / أ"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">الصف الدراسي (اختياري)</label>
                <input
                  type="text"
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(e.target.value)}
                  placeholder="مثال: الصف الأول الابتدائي"
                  className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold mb-1">عدد الحصص اليومية</label>
                <select
                  value={newClassPeriods}
                  onChange={(e) => setNewClassPeriods(Number(e.target.value))}
                  className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
                >
                  {[5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} حصص يومياً
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                <button
                  type="button"
                  onClick={() => setShowAddClass(false)}
                  className="px-3.5 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] text-xs font-semibold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={addingClass}
                  className="px-4 py-2 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {addingClass ? 'جاري الحفظ...' : 'إضافة الفصل'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AiTimetableModal
        open={showAiModal}
        stagePlans={data.stage_plans || []}
        classrooms={data.classrooms || []}
        onClose={() => setShowAiModal(false)}
        onApplied={(payload) => applyPayload(payload)}
        onNotify={showToast}
      />
    </div>
  );
}
