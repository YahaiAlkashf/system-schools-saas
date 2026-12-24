import { Link } from '@inertiajs/react';
import {
  BellAlertIcon,
  CheckBadgeIcon,
  HeartIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

const SEVERITY_BADGE = {
  low: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/20 dark:text-sky-300 dark:border-sky-800',
  moderate: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800',
  high: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800',
  critical: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/30 dark:text-rose-200 dark:border-rose-800',
};

export default function HealthClinicTab({
  students = [],
  severities = [],
  healthRecords = [],
  healthForm,
  setHealthForm,
  pickStudent,
  onSaveHealth,
  onEscalateToNabbih,
  onDeleteHealth,
  escalatingId = null,
}) {
  return (
    <div className="p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#DCE3DE] dark:border-[#2B3036] bg-[#F4F8F6] dark:bg-[#161E1B] px-4 py-3 text-xs">
        <div className="flex items-start gap-2 text-[#1B5E4B] dark:text-[#6EE7B7]">
          <BellAlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>الربط التلقائي مع نظام «نَبِّهْ»:</strong> أي حالة صحية بدرجة خطورة <strong>عالية</strong> أو <strong>حرجة</strong> تُرفع تلقائياً كتنبيه إنذار مبكر، ويمكنك تحويل أي حالة أخرى بضغطة زر.
          </span>
        </div>
        <Link
          href="/principal/early-warning"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white font-bold shrink-0 self-start sm:self-auto"
        >
          <BellAlertIcon className="w-3.5 h-3.5" />
          <span>فتح نظام نَبِّهْ</span>
        </Link>
      </div>

      <form onSubmit={onSaveHealth} className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] p-4 bg-[#FAFBFC] dark:bg-[#14171A] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={healthForm.student_id}
            onChange={(e) => pickStudent(setHealthForm, e.target.value)}
            className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
          >
            <option value="">— اختر طالباً —</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="اسم الطالب *"
            value={healthForm.student_name}
            onChange={(e) => setHealthForm({ ...healthForm, student_name: e.target.value })}
            className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
          />
          <input
            type="text"
            required
            placeholder="الحالة الصحية (ربو، سكري، حساسية...) *"
            value={healthForm.condition_name}
            onChange={(e) => setHealthForm({ ...healthForm, condition_name: e.target.value })}
            className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
          />
          <select
            value={healthForm.severity}
            onChange={(e) => setHealthForm({ ...healthForm, severity: e.target.value })}
            className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
          >
            {severities.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="جوال الطوارئ (ولي الأمر)"
            value={healthForm.emergency_phone}
            onChange={(e) => setHealthForm({ ...healthForm, emergency_phone: e.target.value })}
            className="rounded-lg border px-3 py-2 text-xs font-mono bg-white dark:bg-[#1C2024]"
          />
          <input
            type="text"
            placeholder="الإجراء الإسعافي السريع"
            value={healthForm.emergency_protocol}
            onChange={(e) => setHealthForm({ ...healthForm, emergency_protocol: e.target.value })}
            className="rounded-lg border px-3 py-2 text-xs bg-white dark:bg-[#1C2024]"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-lg bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-bold">
          + حفظ في سجل العيادة
        </button>
      </form>

      {healthRecords.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#5A6577]">
          لا توجد حالات صحية مسجلة في العيادة المدرسية حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {healthRecords.map((h) => (
            <div
              key={h.id}
              className="rounded-xl border border-[#E2E6EC] dark:border-[#2B3036] p-4 bg-[#FAFBFC] dark:bg-[#14171A] flex flex-col justify-between gap-3 text-xs"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <HeartIcon className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="font-bold text-sm text-[#1A202C] dark:text-[#ECEFF4]">{h.student_name}</span>
                    <span className="text-rose-700 dark:text-rose-300 font-bold">— {h.condition_name}</span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${SEVERITY_BADGE[h.severity] || ''}`}>
                      {h.severity_label}
                    </span>
                  </div>
                  <div className="text-[#5A6577] dark:text-[#9AA3AF]">
                    {h.classroom_name ? `الفصل: ${h.classroom_name} • ` : ''}
                    {h.emergency_phone ? `طوارئ: ${h.emergency_phone}` : 'بدون رقم طوارئ'}
                    {h.last_visit_date ? ` • آخر زيارة: ${h.last_visit_date}` : ''}
                  </div>
                  {h.emergency_protocol && (
                    <div className="text-[#4A5568] dark:text-[#CBD5E1]">
                      <strong>الإجراء الإسعافي:</strong> {h.emergency_protocol}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteHealth(h.id)}
                  className="text-rose-600 hover:text-rose-700 p-1 shrink-0"
                  title="حذف السجل"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E2E6EC] dark:border-[#2B3036]">
                {h.in_nabbih ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                      <CheckBadgeIcon className="w-3.5 h-3.5" />
                      <span>مرتبط بنظام نَبِّهْ ({h.nabbih_status_label})</span>
                    </span>
                    <Link
                      href="/principal/early-warning"
                      className="text-[11px] font-bold text-[#1B5E4B] dark:text-[#6EE7B7] hover:underline"
                    >
                      عرض في نَبِّهْ ←
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={escalatingId === h.id}
                    onClick={() => onEscalateToNabbih(h.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-[11px] font-bold disabled:opacity-60"
                  >
                    <BellAlertIcon className="w-3.5 h-3.5" />
                    <span>{escalatingId === h.id ? 'جاري التحويل...' : 'تحويل لنظام نَبِّهْ'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
