import readXlsxFile from 'read-excel-file/browser';

export const STUDENT_IMPORT_FIELDS = [
  { key: 'name', label: 'اسم الطالب *', required: true },
  { key: 'national_id', label: 'رقم الهوية / السجل المدني' },
  { key: 'grade', label: 'الصف الدراسي' },
  { key: 'classroom', label: 'الفصل / الشعبة' },
  { key: 'parent_phone', label: 'جوال ولي الأمر' },
  { key: 'guardian_name', label: 'اسم ولي الأمر' },
  { key: 'nationality', label: 'الجنسية' },
  { key: 'birth_date', label: 'تاريخ الميلاد' },
  { key: 'emergency_phone', label: 'رقم الطوارئ' },
  { key: 'health_status', label: 'الحالة الصحية' },
  { key: 'transport_type', label: 'وسيلة النقل' },
  { key: 'address', label: 'العنوان / الحي' },
  { key: 'academic_year', label: 'العام الدراسي' },
];

const HEADER_SYNONYMS = {
  name: ['اسم الطالب', 'الاسم الرباعي', 'اسم الطالبة', 'الاسم الكامل', 'الاسم', 'student name', 'name'],
  national_id: ['رقم الهوية', 'السجل المدني', 'الهوية الوطنية', 'رقم الإقامة', 'الهوية', 'رقم السجل', 'national id', 'id number'],
  grade: ['الصف الدراسي', 'الصف', 'المرحلة والصف', 'grade'],
  classroom: ['الفصل الدراسي', 'الفصل', 'الشعبة', 'القسم', 'classroom', 'class', 'section'],
  parent_phone: ['جوال ولي الأمر', 'رقم الجوال', 'جوال الأب', 'رقم جوال ولي الأمر', 'الجوال', 'الهاتف', 'رقم الهاتف', 'phone', 'mobile'],
  guardian_name: ['اسم ولي الأمر', 'ولي الأمر', 'اسم الأب', 'guardian'],
  nationality: ['الجنسية', 'nationality'],
  birth_date: ['تاريخ الميلاد', 'الميلاد', 'birth date', 'dob'],
  emergency_phone: ['رقم الطوارئ', 'جوال الطوارئ', 'رقم بديل', 'emergency'],
  health_status: ['الحالة الصحية', 'الوضع الصحي', 'health'],
  transport_type: ['وسيلة النقل', 'النقل', 'النقل المدرسي', 'transport'],
  address: ['العنوان', 'الحي', 'السكن', 'عنوان السكن', 'address'],
  academic_year: ['العام الدراسي', 'السنة الدراسية', 'academic year'],
};

function normalizeHeader(text) {
  return String(text || '')
    .replace(/[\u064B-\u065F\u0670]/g, '') // strip Arabic tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function matchHeaderToField(rawHeader) {
  const norm = normalizeHeader(rawHeader);
  if (!norm) return null;

  for (const [fieldKey, synonyms] of Object.entries(HEADER_SYNONYMS)) {
    for (const syn of synonyms) {
      const normSyn = normalizeHeader(syn);
      if (norm === normSyn || norm.includes(normSyn)) {
        return fieldKey;
      }
    }
  }
  return null;
}

function formatCellValue(cell, isDateCol = false) {
  if (cell === null || cell === undefined) return '';
  if (cell instanceof Date && !Number.isNaN(cell.getTime())) {
    return cell.toISOString().slice(0, 10);
  }
  if (isDateCol && typeof cell === 'number' && cell > 20000 && cell < 60000) {
    // Convert Excel serial date to YYYY-MM-DD
    const utcDays = Math.floor(cell - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(d.getTime())) {
      return d.toISOString().slice(0, 10);
    }
  }
  return String(cell).trim();
}

function parseCsvMatrix(text) {
  const cleanText = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',' || ch === ';') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/**
 * Parse an uploaded Noor Excel (.xlsx) or CSV File and auto-detect header row + column mapping.
 */
export async function parseNoorExcelFile(file) {
  const fileName = String(file?.name || '').toLowerCase();
  let matrix = [];
  const firstSheetName = file?.name || 'Sheet1';

  if (fileName.endsWith('.csv')) {
    const text = await file.text();
    matrix = parseCsvMatrix(text);
  } else if (fileName.endsWith('.xls') && !fileName.endsWith('.xlsx')) {
    throw new Error('يرجى حفظ الملف بصيغة Excel الحديثة (.xlsx) أو (.csv) ثم إعادة المحاولة.');
  } else {
    const rows = await readXlsxFile(file);
    matrix = (rows || []).map((r) => (r || []).map((c) => (c === null || c === undefined ? '' : c)));
  }

  if (!matrix || matrix.length === 0) {
    throw new Error('الملف فارغ ولا يحتوي على بيانات طلاب.');
  }

  // Scan first 15 rows to locate the real Noor header row (skipping Ministry banners)
  let bestRowIdx = 0;
  let bestScore = -1;
  const scanLimit = Math.min(15, matrix.length);

  for (let r = 0; r < scanLimit; r++) {
    const row = matrix[r] || [];
    let score = 0;
    const seen = new Set();
    row.forEach((cell) => {
      const matched = matchHeaderToField(cell);
      if (matched && !seen.has(matched)) {
        seen.add(matched);
        score += matched === 'name' || matched === 'national_id' ? 3 : 1;
      }
    });
    if (score > bestScore) {
      bestScore = score;
      bestRowIdx = r;
    }
  }

  const rawHeaders = (matrix[bestRowIdx] || []).map((h, idx) => {
    const clean = String(h || '').trim();
    return clean || `عمود ${idx + 1}`;
  });

  // Build initial automatic column mapping { fieldKey: columnIndex }
  const mapping = {};
  rawHeaders.forEach((h, colIdx) => {
    const fieldKey = matchHeaderToField(h);
    if (fieldKey && mapping[fieldKey] === undefined) {
      mapping[fieldKey] = colIdx;
    }
  });

  const dataRows = matrix
    .slice(bestRowIdx + 1)
    .filter((row) => Array.isArray(row) && row.some((c) => String(c ?? '').trim() !== ''));

  return {
    sheetName: firstSheetName,
    headerRowIndex: bestRowIdx,
    headers: rawHeaders,
    mapping,
    rawRows: dataRows,
  };
}

/**
 * Transform raw matrix rows using the active column mapping into clean student objects.
 */
export function buildMappedStudentRows(rawRows, mapping) {
  return rawRows
    .map((row) => {
      const obj = {};
      STUDENT_IMPORT_FIELDS.forEach(({ key }) => {
        const colIdx = mapping[key];
        if (colIdx !== undefined && colIdx !== '' && colIdx !== null) {
          obj[key] = formatCellValue(row[Number(colIdx)], key === 'birth_date');
        }
      });
      return obj;
    })
    .filter((r) => (r.name || '').trim() !== '');
}
