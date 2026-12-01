import { useState, useMemo } from 'react';
import { HeartIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import { QUICK_AMOUNTS, formatSar } from './ihsanUtils';

export default function IhsanCollectTab({
  students,
  board,
  activeCampaign,
  submitting,
  onSubmitDonation,
  onOpenReceipt,
}) {
  const [scanInput, setScanInput] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [isExternalDonor, setIsExternalDonor] = useState(false);
  const [externalDonorName, setExternalDonorName] = useState('');
  const [externalClassroom, setExternalClassroom] = useState('مساهم خارجي');
  const [amount, setAmount] = useState('10');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [notes, setNotes] = useState('');

  const selectedStudent = useMemo(
    () => students.find((s) => String(s.id) === String(selectedStudentId)) || null,
    [students, selectedStudentId]
  );

  const handleScanLookup = (val) => {
    setScanInput(val);
    const cleaned = val.trim().toLowerCase();
    if (!cleaned) return;

    const exactCode = students.find((s) => s.code.toLowerCase() === cleaned);
    if (exactCode) {
      setIsExternalDonor(false);
      setSelectedStudentId(String(exactCode.id));
      return;
    }

    const byName = students.find((s) => s.name.toLowerCase().includes(cleaned));
    if (byName && cleaned.length >= 3) {
      setIsExternalDonor(false);
      setSelectedStudentId(String(byName.id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSubmitDonation({
      student_id: !isExternalDonor && selectedStudent ? selectedStudent.id : null,
      donor_name: isExternalDonor ? externalDonorName.trim() : selectedStudent?.name || '',
      classroom: isExternalDonor ? externalClassroom.trim() : selectedStudent?.classroom || '',
      amount: Number(amount),
      payment_method: paymentMethod,
      is_anonymous: isAnonymous,
      notes: notes.trim() || null,
    });
    if (ok) {
      setScanInput('');
      setSelectedStudentId('');
      setExternalDonorName('');
      setNotes('');
      setIsAnonymous(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#E2E6EC] dark:border-[#2B3036] pb-3">
          <div className="flex items-center gap-2">
            <QrCodeIcon className="w-5 h-5 text-[#1B5E4B] dark:text-[#7AC7AE]" />
            <h2 className="text-sm font-bold text-[#1A202C] dark:text-[#ECEFF4]">
              تسجيل مساهمة سريعة وإصدار إيصال
            </h2>
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={isExternalDonor}
              onChange={(e) => setIsExternalDonor(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#1B5E4B]"
            />
            <span>مساهم خارجي / ولي أمر</span>
          </label>
        </div>

        {!isExternalDonor ? (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                مسح باركود بطاقة الطالب (مثال: IHS-0001) أو البحث بالاسم
              </label>
              <input
                type="text"
                value={scanInput}
                onChange={(e) => handleScanLookup(e.target.value)}
                placeholder="وجّه قارئ الباركود هنا أو اكتب اسم الطالب..."
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                اختر الطالب *
              </label>
              <select
                required={!isExternalDonor}
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs"
              >
                <option value="">— اختر الطالب من قائمة المدرسة —</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.code}] {s.name} — {s.classroom}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                اسم المساهم *
              </label>
              <input
                type="text"
                required={isExternalDonor}
                value={externalDonorName}
                onChange={(e) => setExternalDonorName(e.target.value)}
                placeholder="اسم ولي الأمر أو المعلم أو المتبرع..."
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
                الصفة / الجهة
              </label>
              <input
                type="text"
                value={externalClassroom}
                onChange={(e) => setExternalClassroom(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF]">
            مبلغ المساهمة (ريال سعودي) *
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(String(val))}
                className={`px-3.5 py-2 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
                  Number(amount) === val
                    ? 'bg-[#1B5E4B] dark:bg-[#2D8A6E] border-[#1B5E4B] text-white'
                    : 'bg-[#F7F8FA] dark:bg-[#14171A] border-[#D4DAE2] dark:border-[#2B3036] text-[#1A202C] dark:text-[#ECEFF4]'
                }`}
              >
                {val} ر.س
              </button>
            ))}
            <input
              type="number"
              min="1"
              step="0.5"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="مبلغ آخر"
              className="w-28 px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              طريقة الدفع
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-white dark:bg-[#14171A] text-xs"
            >
              <option value="cash">نقدي</option>
              <option value="transfer">تحويل / مدى</option>
              <option value="in_kind">مساهمة عينية</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#9AA3AF] mb-1">
              ملاحظات (اختياري)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="تفاصيل إضافية..."
              className="w-full px-3 py-2 rounded-md border border-[#D4DAE2] dark:border-[#2B3036] bg-[#F7F8FA] dark:bg-[#14171A] text-xs"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 p-3 rounded-md bg-[#F7F8FA] dark:bg-[#14171A] border border-[#E2E6EC] dark:border-[#2B3036] text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="rounded border-[#CBD5E1] text-[#1B5E4B]"
          />
          <span>إخفاء الاسم في لوحة الشرف العامة (يظهر كـ «فاعل خير» للجمهور)</span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#1B5E4B] dark:bg-[#2D8A6E] hover:bg-[#154A3B] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
        >
          <HeartIcon className="w-4 h-4" />
          <span>{submitting ? 'جاري إصدار الإيصال...' : 'تسجيل المساهمة وإصدار الإيصال الرقمي'}</span>
        </button>
      </form>

      {/* Recent Feed */}
      <div className="lg:col-span-5 bg-white dark:bg-[#1C2024] border border-[#E2E6EC] dark:border-[#2B3036] rounded-lg p-5 space-y-3">
        <div className="text-xs font-bold text-[#1F3A5F] dark:text-[#93C5FD] border-b border-[#E2E6EC] dark:border-[#2B3036] pb-2">
          آخر العمليات المسجلة
        </div>
        {(board?.donations || []).length === 0 ? (
          <p className="text-xs text-[#7A869A] py-8 text-center">لم تُسجل عمليات بعد.</p>
        ) : (
          <div className="divide-y divide-[#E2E6EC] dark:divide-[#2B3036] max-h-[380px] overflow-y-auto">
            {board.donations.slice(0, 10).map((d) => (
              <div key={d.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-[#1A202C] dark:text-[#ECEFF4]">
                    {d.donor_name}
                    {d.is_anonymous && (
                      <span className="mr-1.5 text-[10px] px-1.5 py-0.5 rounded bg-[#EEF2F7] text-[#1F3A5F]">
                        مخفي عاماً
                      </span>
                    )}
                  </div>
                  <div className="text-[10.5px] text-[#5A6577] dark:text-[#9AA3AF]">
                    {d.receipt_number} • {d.classroom}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenReceipt({
                      ...d,
                      campaign_title: activeCampaign?.title || '',
                    })
                  }
                  className="text-left shrink-0 hover:underline cursor-pointer"
                >
                  <div className="font-extrabold text-[#1B5E4B] dark:text-[#7AC7AE]">
                    {formatSar(d.amount)}
                  </div>
                  <div className="text-[10px] text-[#1F3A5F] dark:text-[#93C5FD]">عرض الإيصال</div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
