import { useEffect, useState } from 'react';
import axios from 'axios';

export default function SchoolDetailsModal({ school, isOpen, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (school && isOpen) {
      setLoading(true);
      axios.get(`/super-admin/schools/${school.id}`)
        .then((res) => {
          setDetails(res.data);
        })
        .catch((err) => console.error('Error fetching school details:', err))
        .finally(() => setLoading(false));
    } else {
      setDetails(null);
    }
  }, [school, isOpen]);

  if (!isOpen || !school) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1C2024] border border-slate-200 dark:border-[#2B3036] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-fadeIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#2B3036]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EEF5F2] dark:bg-[#1F332C] border border-[#C6DED4] dark:border-[#2C4B40] text-blue-500 dark:text-[#1B5E4B] dark:text-[#7AC7AE] flex items-center justify-center font-bold">
              {school.initial || 'م'}
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">{school.name}</h3>
              <span className="text-xs text-slate-400 font-mono">{school.code}</span>
            </div>
          </div>
          <button onClick={onClose} type="button" className="text-slate-400 hover:text-white transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick stats grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] text-center">
              <span className="block text-xs text-slate-400">إجمالي الحسابات</span>
              <span className="text-lg font-extrabold text-blue-500 mt-0.5 block">{school.accounts || 0}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] text-center">
              <span className="block text-xs text-slate-400">المعلمين</span>
              <span className="text-lg font-extrabold text-emerald-500 mt-0.5 block">{school.teachers_count || 0}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] text-center">
              <span className="block text-xs text-slate-400">الحالة</span>
              <span className={`inline-block text-xs font-semibold mt-1 px-2 py-0.5 rounded-full ${
                school.is_active
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-amber-500/10 text-amber-500'
              }`}>
                {school.statusLabel}
              </span>
            </div>
          </div>

          {/* School Info */}
          <div className="bg-slate-50 dark:bg-[#0d1526] border border-slate-200 dark:border-[#2B3036] rounded-xl p-4 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">المرحلة:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{school.stage}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">المدينة / المنطقة:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{school.city}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">تاريخ الانضمام:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{school.joinDate}</span>
            </div>
          </div>

          {/* Staff List */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-blue-500">badge</span>
              <span>منسوبو المدرسة المسجلين</span>
            </h4>
            {loading ? (
              <div className="py-6 text-center text-slate-400 text-xs">
                <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
              </div>
            ) : details?.users?.data?.length > 0 ? (
              <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg text-xs">
                {details.users.data.map((u) => (
                  <div key={u.id} className="p-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{u.name}</span>
                      <span className="block text-[11px] text-slate-400">{u.email}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-blue-500">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-3 text-center border border-dashed border-[#E2E6EC] dark:border-[#2B3036] rounded-lg">
                لا يوجد كادر مسجل بعد لهذه المدرسة.
              </p>
            )}
          </div>
        </div>

        <div className="px-6 py-3 border-t border-slate-200 dark:border-[#2B3036] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-[#1C2024] text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-200 dark:hover:bg-[#252A30] transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
