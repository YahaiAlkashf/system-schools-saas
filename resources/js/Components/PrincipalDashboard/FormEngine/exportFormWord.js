import {
  findExplicitSignatureColumnKey,
  isMemberTableSection,
  resolveIssuerSignatureKey,
} from './formHelpers';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
}

export function downloadFormAsWord(schema, formState) {
  if (!schema || !formState) return;
  const {
    headerMeta,
    fields,
    checkboxes,
    checklists,
    tables,
    textareas,
    signatures,
    signatureMeta,
  } = formState;

  const issuerSigKey = resolveIssuerSignatureKey(schema);
  const issuerSigSrc =
    signatureMeta?.includeIssuerSignature && signatureMeta?.issuerSignatureData
      ? signatureMeta.issuerSignatureData
      : null;
  const stampSrc =
    signatureMeta?.includeStamp && signatureMeta?.stampDataUri
      ? signatureMeta.stampDataUri
      : null;

  const sectionsHtml = (schema.sections || [])
    .map((sec) => {
      const heading = sec.title
        ? `<div style="background:#EEF2F7;border-right:4px solid #1F3A5F;padding:6px 10px;font-weight:bold;font-size:12pt;color:#1F3A5F;margin:12px 0 6px;">${esc(sec.title)}</div>`
        : '';

      if (sec.type === 'fields') {
        const cols = sec.columns || 2;
        const list = sec.fields || [];
        let rowsHtml = '';
        for (let i = 0; i < list.length; i += cols) {
          const chunk = list.slice(i, i + cols);
          const cells = chunk
            .map(
              (f) => `
              <td style="background:#F8FAFC;font-weight:bold;color:#1F3A5F;width:${Math.floor(38 / cols)}%;">${esc(f.label)}</td>
              <td style="width:${Math.floor(62 / cols)}%;">${esc(fields?.[f.name] || '')}</td>`
            )
            .join('');
          rowsHtml += `<tr>${cells}</tr>`;
        }
        return `${heading}<table class="doc-table"><tbody>${rowsHtml}</tbody></table>`;
      }

      if (sec.type === 'checkboxes') {
        const selected = checkboxes?.[sec.id] || [];
        const itemsHtml = (sec.options || [])
          .map((opt) => {
            const isChecked = selected.includes(opt);
            return `<span style="display:inline-block;margin-left:16px;margin-bottom:4px;font-size:11pt;">${isChecked ? '☑' : '☐'} ${esc(opt)}</span>`;
          })
          .join(' ');
        return `${heading}<div style="border:1px solid #CBD5E1;padding:8px 12px;background:#FFFFFF;">${itemsHtml}</div>`;
      }

      if (sec.type === 'checklist') {
        const rows = checklists?.[sec.id] || [];
        const ratingCols = (sec.columns || []).filter((c) => c.type === 'radio');
        const hasNotes = (sec.columns || []).some((c) => c.type === 'text');

        const thead = `
          <tr style="background:#1F3A5F;color:#FFFFFF;">
            <th style="width:6%;text-align:center;">م</th>
            <th style="text-align:right;">البند / المعيار</th>
            ${ratingCols.map((c) => `<th style="width:11%;text-align:center;">${esc(c.label)}</th>`).join('')}
            ${hasNotes ? '<th style="width:22%;text-align:right;">ملاحظات</th>' : ''}
          </tr>`;

        const tbody = rows
          .map(
            (r, idx) => `
            <tr>
              <td style="text-align:center;font-weight:bold;">${idx + 1}</td>
              <td>${esc(r.label)}</td>
              ${ratingCols
                .map((c) => `<td style="text-align:center;font-size:13pt;color:#1F3A5F;">${r.choice === c.key ? '☑' : '☐'}</td>`)
                .join('')}
              ${hasNotes ? `<td>${esc(r.notes || '')}</td>` : ''}
            </tr>`
          )
          .join('');

        return `${heading}<table class="doc-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
      }

      if (sec.type === 'table') {
        const rows = tables?.[sec.id] || [];
        const cols = sec.columns || [];
        const hasMemberSig = isMemberTableSection(sec);
        const explicitSigKey = hasMemberSig ? findExplicitSignatureColumnKey(sec) : null;
        const appendMemberSigCol = hasMemberSig && !explicitSigKey;

        const thead = `
          <tr style="background:#1F3A5F;color:#FFFFFF;">
            <th style="width:6%;text-align:center;">م</th>
            ${cols.map((c) => `<th style="text-align:center;${c.width ? `width:${c.width};` : ''}">${esc(c.label)}</th>`).join('')}
            ${appendMemberSigCol ? '<th style="width:14%;text-align:center;">التوقيع</th>' : ''}
          </tr>`;
        const tbody = rows
          .map((r, idx) => {
            const memberSigImg = r._member_signature?.signature_image || null;
            const cells = cols
              .map((c) => {
                if (explicitSigKey && c.key === explicitSigKey) {
                  return `<td style="text-align:center;">${
                    memberSigImg
                      ? `<img src="${memberSigImg}" width="75" height="28" />`
                      : esc(r[c.key] || '............')
                  }</td>`;
                }
                return `<td>${esc(r[c.key] || '')}</td>`;
              })
              .join('');
            const extraSigCell = appendMemberSigCol
              ? `<td style="text-align:center;">${
                  memberSigImg
                    ? `<img src="${memberSigImg}" width="75" height="28" />`
                    : '............'
                }</td>`
              : '';
            return `
            <tr>
              <td style="text-align:center;font-weight:bold;">${idx + 1}</td>
              ${cells}
              ${extraSigCell}
            </tr>`;
          })
          .join('');
        return `${heading}<table class="doc-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table>`;
      }

      if (sec.type === 'textarea') {
        const val = textareas?.[sec.id] || '';
        return `${heading}<div style="border:1px solid #CBD5E1;min-height:56px;padding:8px 12px;font-size:11pt;line-height:1.8;">${esc(val) || '&nbsp;'}</div>`;
      }

      return '';
    })
    .join('');

  const sigs = schema.signatures || [];
  const sigHtml =
    sigs.length > 0 || schema.showSeal || stampSrc
      ? `
      <table style="width:100%;border:none;margin-top:24px;">
        <tr>
          ${sigs
            .map((s) => {
              const resolvedName =
                signatures?.[s.key] || (s.nameField ? fields?.[s.nameField] : '') || '..........................';
              const showIssuerImg = s.key === issuerSigKey && issuerSigSrc;
              return `
                <td style="border:none;text-align:center;vertical-align:top;padding:6px;">
                  <div style="font-weight:bold;color:#1F3A5F;font-size:11pt;margin-bottom:6px;">${esc(s.role)}</div>
                  <div style="font-size:11pt;margin-bottom:8px;">${esc(resolvedName)}</div>
                  ${
                    showIssuerImg
                      ? `<img src="${issuerSigSrc}" width="115" height="42" />`
                      : `<div style="font-size:10pt;color:#64748B;">التوقيع: ..........................</div>`
                  }
                </td>`;
            })
            .join('')}
          ${
            schema.showSeal || stampSrc
              ? `<td style="border:none;text-align:center;vertical-align:middle;width:110px;">
                  ${
                    stampSrc
                      ? `<img src="${stampSrc}" width="84" height="84" />`
                      : `<div style="border:1px dashed #94A3B8;padding:14px 8px;font-size:10pt;color:#64748B;">الختم الرسمي</div>`
                  }
                </td>`
              : ''
          }
        </tr>
      </table>`
      : '';

  const confidentialBadge = schema.isConfidential
    ? `<div style="text-align:left;color:#B91C1C;font-weight:bold;font-size:10pt;margin-bottom:4px;">[ سري ومقيد ]</div>`
    : '';

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40" dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8" />
      <title>${esc(schema.title)}</title>
      <style>
        body { font-family: "Traditional Arabic", "Arial", sans-serif; direction: rtl; font-size: 12pt; color: #111827; margin: 14mm; }
        .doc-table { width: 100%; border-collapse: collapse; font-size: 11pt; margin-bottom: 6px; }
        .doc-table th, .doc-table td { border: 1px solid #94A3B8; padding: 6px 8px; }
      </style>
    </head>
    <body>
      ${confidentialBadge}
      <table style="width:100%;border:none;border-bottom:2px solid #1F3A5F;padding-bottom:8px;margin-bottom:10px;">
        <tr>
          <td style="border:none;text-align:right;font-size:11pt;font-weight:bold;color:#1F3A5F;">
            المملكة العربية السعودية<br/>
            وزارة التعليم<br/>
            ${esc(headerMeta.regionName)}
          </td>
          <td style="border:none;text-align:left;font-size:10.5pt;color:#334155;">
            <strong>نموذج رقم:</strong> (${esc(schema.code)})<br/>
            <strong>المدرسة:</strong> ${esc(headerMeta.schoolName)}<br/>
            <strong>العام / الفصل:</strong> ${esc(headerMeta.academicYear)} — ${esc(headerMeta.semester)}<br/>
            <strong>التاريخ:</strong> ${esc(headerMeta.recordDate)}
          </td>
        </tr>
      </table>

      <div style="background:#1F3A5F;color:#FFFFFF;text-align:center;padding:10px 14px;margin-bottom:12px;">
        <div style="font-size:15pt;font-weight:bold;">${esc(schema.title)}</div>
        ${schema.subtitle ? `<div style="font-size:10.5pt;margin-top:3px;color:#E2E8F0;">${esc(schema.subtitle)}</div>` : ''}
      </div>

      ${sectionsHtml}
      ${sigHtml}
    </body>
    </html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeCode = String(schema.code || 'form').replace(/[^\w\u0600-\u06FF-]/g, '');
  link.download = `نموذج_${safeCode}_${schema.title.slice(0, 40)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
