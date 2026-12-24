function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function downloadCommitteeAsWord(template, form, branding = null) {
  const stampSrc = branding?.stamp_data_uri || null;
  const signatureSrc = branding?.signature_data || null;
  const footerSigBlock = `
      <table style="width:100%;margin-top:28px;border:none;text-align:center;">
        <tr>
          <td style="width:50%;border:none;vertical-align:top;font-weight:bold;color:#7C6F1D;">
            الختم الرسمي
            ${stampSrc ? `<div style="margin-top:6px;"><img src="${stampSrc}" width="84" height="84" /></div>` : ''}
          </td>
          <td style="width:50%;border:none;vertical-align:top;font-weight:bold;color:#7C6F1D;">
            مدير المدرسة<br/>${esc(form.principalName)}
            ${signatureSrc ? `<div style="margin-top:6px;"><img src="${signatureSrc}" width="120" height="48" /></div>` : ''}
          </td>
        </tr>
      </table>`;
  const memberRowsNoSig = (form.members || [])
    .map(
      (m) => `
      <tr>
        <td>${esc(m.name)}</td>
        <td style="color:#1B5E4B;font-weight:bold;text-align:center;">${esc(m.jobTitle)}</td>
        <td style="color:#1B5E4B;font-weight:bold;text-align:center;">${esc(m.role)}</td>
      </tr>`
    )
    .join('');

  const memberRowsWithSig = (form.members || [])
    .map(
      (m) => `
      <tr>
        <td>${esc(m.name)}</td>
        <td style="color:#1B5E4B;font-weight:bold;text-align:center;">${esc(m.jobTitle)}</td>
        <td style="color:#1B5E4B;font-weight:bold;text-align:center;">${esc(m.role)}</td>
        <td></td>
      </tr>`
    )
    .join('');

  const duties = form.duties || [];
  const dutiesHtml = duties
    .map((d, idx) => `<li style="margin-bottom:6px;">${esc(d)}</li>`)
    .join('');

  const headerBanner = `
    <div style="background:#0C3D4A;color:#fff;padding:12px 18px;border-radius:0 0 12px 12px;margin-bottom:14px;">
      <table style="width:100%;border:none;color:#fff;">
        <tr>
          <td style="border:none;text-align:right;font-weight:bold;font-size:13pt;">وزارة التعليم — Ministry of Education</td>
          <td style="border:none;text-align:left;font-weight:bold;font-size:12pt;">الإدارة العامة للتعليم ${esc(form.regionName)}</td>
        </tr>
        <tr>
          <td colspan="2" style="border:none;text-align:center;padding-top:6px;font-size:12pt;font-weight:bold;">
            مدرسة ${esc(form.schoolName)}
          </td>
        </tr>
      </table>
    </div>`;

  const page3Html =
    duties.length > 0
      ? `
      <div style="page-break-before:always;"></div>
      ${headerBanner}
      <h3 style="color:#1B5E4B;text-decoration:underline;">${esc(template.dutiesHeading)}</h3>
      <ol style="font-size:13pt;line-height:1.8;padding-right:24px;">${dutiesHtml}</ol>
      <table class="doc-table" style="margin-top:16px;">
        <thead>
          <tr style="background:#B8860B;color:#fff;">
            <th style="width:30%;">الاسم</th>
            <th style="width:28%;">${esc(template.colJobLabel)}</th>
            <th style="width:22%;">${esc(template.colRoleLabel)}</th>
            <th style="width:20%;">التوقيع</th>
          </tr>
        </thead>
        <tbody>${memberRowsWithSig}</tbody>
      </table>
      ${footerSigBlock}`
      : '';

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40" dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8" />
      <title>${esc(template.title)}</title>
      <style>
        body { font-family: "Traditional Arabic", "Arial", sans-serif; direction: rtl; font-size: 14pt; color: #111; }
        .doc-table { width: 100%; border-collapse: collapse; font-size: 13pt; }
        .doc-table th, .doc-table td { border: 1px solid #333; padding: 8px 10px; }
      </style>
    </head>
    <body>
      ${headerBanner}
      <div style="text-align:center;padding:80px 20px;">
        <h1 style="font-size:32pt;color:#9A7B1C;margin-bottom:14px;">سجل لجان المدرسة</h1>
        <h2 style="font-size:20pt;color:#1D6FA5;margin-bottom:90px;">${esc(template.title)}</h2>
        <div style="font-size:16pt;font-weight:bold;color:#7C6F1D;">
          مدير المدرسة<br/>${esc(form.principalName)}
        </div>
      </div>

      <div style="page-break-before:always;"></div>
      ${headerBanner}
      <h2 style="text-align:center;color:#1D6FA5;font-size:20pt;">${esc(template.title)}</h2>
      <h3 style="color:#1B5E4B;text-decoration:underline;">${esc(template.decisionHeading)}</h3>
      <p style="font-size:14pt;line-height:1.9;font-weight:bold;">
        ${esc(template.buildDecisionText(form.academicYear))}
      </p>
      <table class="doc-table" style="margin-top:16px;">
        <thead>
          <tr style="background:#B8860B;color:#fff;">
            <th style="width:36%;">الاسم</th>
            <th style="width:34%;">${esc(template.colJobLabel)}</th>
            <th style="width:30%;">${esc(template.colRoleLabel)}</th>
          </tr>
        </thead>
        <tbody>${memberRowsNoSig}</tbody>
      </table>
      ${footerSigBlock}

      ${page3Html}
    </body>
    </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${template.title}_${form.academicYear || '1448'}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
