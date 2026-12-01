import { PrinterIcon, ShareIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { buildWhatsAppUrl, formatSar } from './ihsanUtils';

export default function IhsanReceiptModal({ receipt, schoolName, stampSrc, onClose }) {
  if (!receipt) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white text-[#111827] rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl border-t-4 border-[#1B5E4B]">
        <div className="no-print flex items-center justify-between">
          <span className="text-xs font-bold text-[#1B5E4B]">إيصال مساهمة رقمي موثّق</span>
          <button
            type="button"
            onClick={onClose}
            className="text-[#64748B] hover:text-[#111827] cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center border-b border-[#E2E8F0] pb-3 space-y-1">
          <div className="text-sm font-extrabold text-[#1F3A5F]">{schoolName}</div>
          <div className="text-xs font-semibold text-[#1B5E4B]">{receipt.campaign_title}</div>
          <div className="text-[11px] font-mono font-bold text-[#475569]">
            رقم الإيصال: {receipt.receipt_number}
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#64748B]">اسم المساهم:</span>
            <span className="font-bold">{receipt.donor_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">الفصل / الصفة:</span>
            <span className="font-semibold">{receipt.classroom}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">المبلغ:</span>
            <span className="font-extrabold text-[#1B5E4B] text-sm">
              {formatSar(receipt.amount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">طريقة الدفع:</span>
            <span className="font-semibold">{receipt.payment_method_label}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">التاريخ والوقت:</span>
            <span>{receipt.donated_at}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
          <div className="text-[11px] text-[#475569]">
            <div className="font-bold text-[#1F3A5F]">شكراً لعطائكم</div>
            <div>جزاكم الله خيراً</div>
          </div>
          {stampSrc ? (
            <img src={stampSrc} alt="الختم الرسمي" className="w-16 h-16 object-contain opacity-90" />
          ) : (
            <div className="w-14 h-14 rounded-full border border-dashed border-[#94A3B8] flex items-center justify-center text-[9px] text-[#64748B] text-center">
              الختم
              <br />
              الرسمي
            </div>
          )}
        </div>

        <div className="no-print grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-[#1F3A5F] text-white text-xs font-semibold cursor-pointer"
          >
            <PrinterIcon className="w-4 h-4" />
            <span>طباعة الإيصال</span>
          </button>
          <a
            href={buildWhatsAppUrl(receipt.parent_phone, receipt, schoolName)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-md bg-[#1B5E4B] text-white text-xs font-semibold"
          >
            <ShareIcon className="w-4 h-4" />
            <span>شكر عبر واتساب</span>
          </a>
        </div>
      </div>
    </div>
  );
}
