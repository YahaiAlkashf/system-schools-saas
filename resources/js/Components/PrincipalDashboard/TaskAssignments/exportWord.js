function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadAssignmentAsWord(template, form, branding = null) {
  const stampSrc = branding?.stamp_data_uri || null;
  const signatureSrc = branding?.signature_data || null;
  const schoolName = escapeHtml(form.schoolName || 'اسم المدرسة');
  const regionName = escapeHtml(form.regionName || 'اسم المنطقة');
  const principalName = escapeHtml(form.principalName || '');
  const assigneeName = escapeHtml(form.assigneeName || '');
  const civilId = escapeHtml(form.civilId || '');
  const day = escapeHtml(form.day || '');
  const hijriDate = escapeHtml(form.hijriDate || '');
  const duration = escapeHtml(form.duration || 'عام دراسي');

  const headerHtml = `
    <table style="width:100%; border-collapse:collapse; background:#183642; color:#ffffff; margin-bottom:12px;">
      <tr>
        <td style="padding:14px 18px; width:50%; text-align:right; font-weight:bold; font-size:14pt;">
          وزارة التعليم<br/><span style="font-size:9pt; font-weight:normal;">Ministry of Education</span>
        </td>
        <td style="padding:14px 18px; width:50%; text-align:left; font-weight:bold; font-size:12pt; border-right:1px solid #4A7C6F;">
          الإدارة العامة للتعليم<br/>${regionName}
        </td>
      </tr>
      <tr>
        <td colspan="2" style="background:#102933; color:#ffffff; text-align:center; padding:8px; font-size:14pt; font-weight:bold;">
          ${schoolName}
        </td>
      </tr>
    </table>
  `;

  const footerHtml = `
    <div style="margin-top:24px; background:#779E82; color:#ffffff; padding:6px 14px; font-size:10pt; font-weight:bold;">
      سجل التكليفات والمهام - ${schoolName}
    </div>
  `;

  const copiesHtml = template.copies
    .map((c) => `<div style="margin:3px 0;">✓ ${escapeHtml(c)}</div>`)
    .join('');

  const page1Html = `
    ${headerHtml}
    <div style="background:#C5E0B4; border:1px solid #183642; color:#183642; text-align:center; padding:8px; font-size:13pt; font-weight:bold; margin:14px auto; width:80%;">
      ${escapeHtml(template.decisionTitle)}
    </div>
    <table style="width:100%; margin:10px 0; font-size:11pt;">
      <tr>
        <td style="text-align:right;">اليوم: <strong>${day}</strong></td>
        <td style="text-align:center;">التاريخ: <strong>${hijriDate} هـ</strong></td>
        <td style="text-align:left;">المدة: <strong>${duration}</strong></td>
      </tr>
    </table>
    <table style="width:100%; border-collapse:collapse; margin:14px 0; font-size:11pt;">
      <tr style="background:#7CC566; font-weight:bold; text-align:center;">
        <td style="border:1px solid #183642; padding:8px; width:35%;">رقم السجل المدني</td>
        <td style="border:1px solid #183642; padding:8px; width:65%;">الاسم</td>
      </tr>
      <tr style="text-align:center;">
        <td style="border:1px solid #183642; padding:10px; font-weight:bold;">${civilId || '&nbsp;'}</td>
        <td style="border:1px solid #183642; padding:10px; font-weight:bold;">${assigneeName || '&nbsp;'}</td>
      </tr>
    </table>
    <div style="font-size:11.5pt; line-height:1.9; text-align:justify; margin-top:14px;">
      <p><strong>أنا مدير المدرسة:</strong> ${principalName}</p>
      <p>${escapeHtml(template.decisionIntro)}</p>
      <p><strong>${escapeHtml(template.buildDecisionMain(form))}</strong></p>
      <p>${escapeHtml(template.decisionGoal)}</p>
      <p>${escapeHtml(template.decisionAdvice)}</p>
      <p style="text-align:center; font-weight:bold; margin-top:16px;">${escapeHtml(template.decisionClosing)}</p>
    </div>
    <div style="margin-top:20px; font-size:11pt;">
      <p><strong>اسم المكلف:</strong> ${assigneeName}</p>
      <p><strong>التوقيع:</strong> .................................</p>
    </div>
    <table style="width:100%; margin-top:22px; font-size:11pt; text-align:center;">
      <tr>
        <td style="width:50%; vertical-align:top;">
          <strong>الختم</strong>
          ${stampSrc ? `<div style="margin-top:6px;"><img src="${stampSrc}" width="84" height="84" /></div>` : ''}
        </td>
        <td style="width:50%; vertical-align:top;">
          <strong>مدير المدرسة</strong><br/>${principalName}
          ${signatureSrc ? `<div style="margin-top:6px;"><img src="${signatureSrc}" width="120" height="48" /></div>` : ''}
        </td>
      </tr>
    </table>
    <div style="margin-top:24px; font-size:10.5pt;">
      ${copiesHtml}
    </div>
    ${footerHtml}
  `;

  const jobCardRows = template.jobCard
    .map((row) => {
      const val = Array.isArray(row.value)
        ? row.value.map((line) => `<div>${escapeHtml(line)}</div>`).join('')
        : escapeHtml(row.value);
      return `
        <tr>
          <td style="border:1px solid #183642; background:#7CC566; color:#ffffff; font-weight:bold; padding:7px 10px; width:28%; text-align:center;">${escapeHtml(row.label)}</td>
          <td style="border:1px solid #183642; padding:7px 12px; width:72%;">${val}</td>
        </tr>
      `;
    })
    .join('');

  const extraPagesHtml = template.dutiesPages
    .map((page) => {
      const dutiesList = page.duties
        .map((duty, i) => `<li style="margin-bottom:5px;">${escapeHtml(duty)}</li>`)
        .join('');

      const notesHtml = page.notes
        ? `<div style="margin-top:14px; font-size:10.5pt;">
             <p style="font-weight:bold;">${escapeHtml(page.notesTitle)}</p>
             ${page.notes.map((n) => `<p>* ${escapeHtml(n)}</p>`).join('')}
           </div>`
        : '';

      const sigHtml = page.showSignatureAtEnd
        ? `<div style="margin-top:22px; font-size:11pt;">
             <p><strong>اسم المكلف:</strong> ${assigneeName}</p>
             <p><strong>التوقيع:</strong> .................................</p>
           </div>`
        : '';

      return `
        <br clear="all" style="page-break-before:always;" />
        ${headerHtml}
        ${page.showJobCard ? `<table style="width:100%; border-collapse:collapse; margin:12px 0; font-size:10.5pt;">${jobCardRows}</table>` : ''}
        ${page.showJobCard ? `<h3 style="font-size:12pt; text-decoration:underline; margin:14px 0 8px;">المهام والمسؤوليات الوظيفية:</h3>` : ''}
        ${page.continuationText ? `<p style="font-size:10.5pt; line-height:1.7;">${escapeHtml(page.continuationText)}</p>` : ''}
        <ol start="${page.startNumber}" style="font-size:10.5pt; line-height:1.7; padding-right:22px;">
          ${dutiesList}
        </ol>
        ${notesHtml}
        ${sigHtml}
        ${footerHtml}
      `;
    })
    .join('');

  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40"
          dir="rtl" lang="ar">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(template.title)}</title>
        <style>
          body { font-family: 'Cairo', 'Arial', sans-serif; direction: rtl; color: #183642; margin: 20px; }
        </style>
      </head>
      <body>
        ${page1Html}
        ${extraPagesHtml}
      </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', fullDoc], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeName = (form.assigneeName || template.shortTitle).replace(/[\\/:*?"<>|]/g, '_');
  link.download = `${template.shortTitle} - ${safeName}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
