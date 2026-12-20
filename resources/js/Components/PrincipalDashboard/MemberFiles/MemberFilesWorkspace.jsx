import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  FolderOpenIcon,
  MagnifyingGlassIcon,
  PrinterIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import TeacherAttendanceRecord from './TeacherAttendanceRecord';
import OtherMemberDossier from './OtherMemberDossier';

const CATEGORY_TABS = [
  { key: '', label: 'الكل', countKey: 'all' },
  { key: 'teacher', label: 'المعلمون', countKey: 'teacher' },
  { key: 'vice_principal', label: 'الوكلاء', countKey: 'vice_principal' },
  { key: 'counselor', label: 'الموجهون', countKey: 'counselor' },
  { key: 'admin_staff', label: 'الإداريون', countKey: 'admin_staff' },
  { key: 'student', label: 'الطلاب', countKey: 'student' },
];

const CATEGORY_BADGE = {
  teacher: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  vice_principal: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
  counselor: 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300',
  admin_staff: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  student: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export default function MemberFilesWorkspace() {
  const [members, setMembers] = useState([]);
  const [counts, setCounts] = useState({});
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loadingList, setLoadingList] = useState(true);

  const [selectedUid, setSelectedUid] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoadingList(true);
    try {
      const { data } = await axios.get('/principal/member-files/list', {
        params: {
          category: category || undefined,
          search: search || undefined,
        },
      });
      setMembers(data.members || []);
      setCounts(data.counts || {});
    } catch {
      setMembers([]);
    } finally {
      setLoadingList(false);
    }
  }, [category, search]);

  useEffect(() => {
    const timer = setTimeout(fetchMembers, 180);
    return () => clearTimeout(timer);
  }, [fetchMembers]);

  const handleSelectMember = async (item) => {
    setSelectedUid(item.uid);
    setLoadingProfile(true);
    try {
      const { data } = await axios.get(`/principal/member-files/${item.category}/${item.id}`);
      setProfile(data.profile || null);
    } catch {
      setProfile(null);
    } finally {
      setLoadingProfile(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
            ملفات منسوبي المدرسة
          </h1>
          <p className="text-xs text-[#5A6577] dark:text-[#9AA3AF] mt-0.5">
            ابحث عن أي معلم أو وكيل أو موجّه أو إداري أو طالب لاستعراض ملفه الكامل وسجلات الحضور والغياب والاعتذارات.
          </p>
        </div>

        {profile && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1F3A5F] text-white text-xs font-bold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة الملف</span>
          </button>
        )}
      </div>

      {/* Search & Category Filter Bar */}
      <div className="no-print bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-3.5 space-y-3">
        <div className="relative">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#7A869A] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم أو رقم الهوية أو الجوال أو البريد الإلكتروني..."
            className="w-full pr-9 pl-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-semibold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setCategory(tab.key)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                category === tab.key
                  ? 'bg-[#1B5E4B] text-white'
                  : 'bg-[#F7F8FA] dark:bg-[#14171A] text-[#4A5568] dark:text-[#CBD5E1] hover:bg-[#E2E6EC]'
              }`}
            >
              {tab.label} ({counts[tab.countKey] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Split Layout: Members List + Dossier Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Members List */}
        <div className="no-print lg:col-span-4 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#E2E6EC] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs font-bold text-[#4A5568] dark:text-[#CBD5E1]">
            نتائج البحث ({members.length})
          </div>
          <div className="max-h-[600px] overflow-y-auto divide-y divide-[#E2E6EC] dark:divide-[#2B3036]">
            {loadingList ? (
              <div className="p-8 text-center text-xs text-[#7A869A]">جاري البحث...</div>
            ) : members.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#7A869A]">لا توجد نتائج مطابقة.</div>
            ) : (
              members.map((item) => {
                const active = selectedUid === item.uid;
                return (
                  <button
                    key={item.uid}
                    type="button"
                    onClick={() => handleSelectMember(item)}
                    className={`w-full text-right px-4 py-3 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EEF5F2] dark:bg-[#1F332C]'
                        : 'hover:bg-[#F7F8FA] dark:hover:bg-[#22272C]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#1A202C] dark:text-[#ECEFF4] truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#5A6577] dark:text-[#9AA3AF] truncate">
                        {item.subtitle || item.national_id || '—'}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        CATEGORY_BADGE[item.category] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.category_label}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Member Dossier */}
        <div className="lg:col-span-8 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 min-h-[420px]">
          {loadingProfile ? (
            <div className="py-20 text-center text-xs text-[#7A869A]">جاري تحميل بيانات الملف...</div>
          ) : !profile ? (
            <div className="py-20 text-center space-y-2">
              <FolderOpenIcon className="w-12 h-12 text-[#CBD5E1] mx-auto" />
              <p className="text-sm font-bold text-[#4A5568] dark:text-[#CBD5E1]">اختر شخصاً من القائمة لعرض ملفه</p>
              <p className="text-xs text-[#7A869A]">
                ستظهر هنا معلوماته الشخصية، وسجل الحضور والغياب والاعتذارات والحصص للمعلمين، وملفات باقي المنسوبين والطلاب.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Dossier Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E6EC] dark:border-[#2B3036]">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#EEF5F2] dark:bg-[#1F332C] flex items-center justify-center text-[#1B5E4B] dark:text-[#7AC7AE]">
                    <UserCircleIcon className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#1A202C] dark:text-[#ECEFF4]">
                      {profile.basic?.name}
                    </h2>
                    <span
                      className={`inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        CATEGORY_BADGE[profile.category] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {profile.category_label}
                    </span>
                  </div>
                </div>
              </div>

              {profile.category === 'teacher' ? (
                <TeacherAttendanceRecord profile={profile} />
              ) : (
                <OtherMemberDossier profile={profile} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
