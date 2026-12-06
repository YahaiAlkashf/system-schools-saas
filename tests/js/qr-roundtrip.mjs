/**
 * فحص حقيقي لرمز QR الذي تطبعه صفحة المستند:
 * يولّد الرمز بنفس إعدادات مكوّن QrImage المستخدم في DocumentPrint.jsx
 * (حزمة qrcode، نفس الحجم والهامش واللون)، ثم يفكّه بمفكك مستقل (jsQR)
 * ويتحقق أن النص المفكوك هو رابط التحقق نفسه.
 *
 * التشغيل:
 *   npm i -D jsqr pngjs
 *   node tests/js/qr-roundtrip.mjs
 *
 * (qrcode موجود أصلاً في تبعيات المشروع، ولا يضيف هذا الفحص أي تبعية وقت تشغيل.)
 */
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

// نفس الإعدادات التي يستخدمها QrImage داخل صفحة الطباعة.
const qrOptions = (size, margin) => ({
  width: size,
  margin,
  color: { dark: '#1F3A5F', light: '#FFFFFF' },
});

const cases = [
  { size: 480, margin: 2, payload: 'hello' },
  { size: 480, margin: 2, payload: 'https://system-schools.test/verify/' + 'a'.repeat(40) },
  { size: 480, margin: 2, payload: 'https://schools.example.sa/verify/' + 'Zx9'.repeat(13) + 'Q' },
  { size: 480, margin: 2, payload: 'https://system-schools-saas.example.com/verify/' + 'K7m2'.repeat(10) },
  { size: 480, margin: 2, payload: 'https://schools.ministry.example.gov.sa/verify/' + 'T5p8'.repeat(14) },
  // الإعداد الافتراضي للمكوّن في بقية الصفحات.
  { size: 120, margin: 1, payload: 'https://system-schools.test/verify/' + 'b'.repeat(40) },
];

function decodeDataUrl(dataUrl) {
  const png = PNG.sync.read(Buffer.from(dataUrl.split(',')[1], 'base64'));

  return jsQR(new Uint8ClampedArray(png.data), png.width, png.height, {
    inversionAttempts: 'attemptBoth',
  });
}

let failures = 0;

for (const { size, margin, payload } of cases) {
  const dataUrl = await QRCode.toDataURL(payload, qrOptions(size, margin));
  const decoded = decodeDataUrl(dataUrl)?.data ?? null;
  const ok = decoded === payload;

  if (!ok) {
    failures += 1;
  }

  console.log(
    `${ok ? 'OK  ' : 'FAIL'} size=${size} margin=${margin} bytes=${String(payload.length).padStart(3)}  ` +
      (decoded === payload ? 'decoded match' : decoded === null ? '(لم يُقرأ)' : `decoded: ${decoded}`)
  );
}

console.log(`\n${cases.length - failures}/${cases.length} payloads decoded correctly`);
process.exit(failures === 0 ? 0 : 1);
