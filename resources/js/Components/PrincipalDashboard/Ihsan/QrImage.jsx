import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrImage({ value, size = 120, margin = 1, alt = 'QR Code', className = '' }) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    if (!value) {
      setDataUrl('');
      return;
    }

    QRCode.toDataURL(String(value), {
      width: size,
      margin,
      color: {
        dark: '#1F3A5F',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [value, size, margin]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-[#F3F5F7] rounded flex items-center justify-center text-[10px] text-[#94A3B8] ${className}`}
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      className={`rounded border border-[#E2E6EC] bg-white ${className}`}
    />
  );
}
