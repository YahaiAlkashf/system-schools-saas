import { buildPlanPages, defaultLogoUrl, PLAN_DOC_CSS } from './planDocument';

export function downloadOperationalPlanAsWord(plan) {
  const pages = buildPlanPages(plan, defaultLogoUrl());
  const body = pages
    .map((p, i) => `${i > 0 ? '<br clear="all" style="page-break-before:always" />' : ''}<div class="op-doc">${p.html}</div>`)
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40" dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8" />
      <title>${plan.title || 'الخطة التشغيلية'}</title>
      <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
      <style>
        @page Section1 { size: 841.9pt 595.3pt; mso-page-orientation: landscape; margin: 42pt 48pt 42pt 48pt; }
        div.Section1 { page: Section1; }
        body { direction: rtl; }
        ${PLAN_DOC_CSS}
        .op-doc .op-header { display: block; }
        .op-doc .op-header-side, .op-doc .op-header-logo { display: inline-block; vertical-align: middle; }
      </style>
    </head>
    <body><div class="Section1">${body}</div></body>
    </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `الخطة_التشغيلية_${plan.academicYear || 'جديدة'}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
