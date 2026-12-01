export const QUICK_AMOUNTS = [5, 10, 20, 50, 100];

export function formatSar(val) {
  return `${Number(val || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })} ر.س`;
}

export function buildWhatsAppUrl(phone, receipt, schoolName) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  const formatted = digits.startsWith('05') ? `966${digits.slice(1)}` : digits;
  const text = [
    `السلام عليكم ورحمة الله وبركاته،`,
    `تتقدم إدارة ${schoolName} بجزيل الشكر والتقدير لولي أمر الطالب: ${receipt.donor_name}`,
    `على المساهمة في (${receipt.campaign_title}) بمبلغ ${receipt.amount} ريال.`,
    `رقم الإيصال: ${receipt.receipt_number}`,
    `جزاكم الله خيراً وبارك فيكم.`,
  ].join('\n');

  return formatted
    ? `https://wa.me/${formatted}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
}
