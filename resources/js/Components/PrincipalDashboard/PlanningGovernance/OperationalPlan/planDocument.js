import {
  OPERATIONAL_AXES,
  STAFF_COUNT_FIELDS,
  SPECIAL_ED_LEVELS,
  sumValues,
} from './defaultPlanData';

/**
 * Single source of truth for the operational plan document.
 * The same page HTML is used by the live preview, the browser print (PDF)
 * and the Word export, so the three outputs always match the official
 * Word template (A4 landscape) exactly.
 */

export const PLAN_DOC_CSS = `
.op-doc { font-family: "Traditional Arabic", "Simplified Arabic", "Arial", sans-serif; color: #000; direction: rtl; font-size: 13px; line-height: 1.55; }
.op-doc * { box-sizing: border-box; }
.op-doc .op-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 6px; border-bottom: 3px solid #C00000; margin-bottom: 14px; }
.op-doc .op-header-side { font-weight: bold; font-size: 13px; line-height: 1.7; width: 38%; }
.op-doc .op-header-right { text-align: right; }
.op-doc .op-header-left { text-align: left; white-space: pre-line; }
.op-doc .op-header-logo { width: 24%; text-align: center; }
.op-doc .op-header-logo img { height: 62px; width: auto; }
.op-doc .op-title-box { margin: 40px auto 28px; width: 78%; border: 3px double #1F3864; border-radius: 14px; padding: 22px 16px; text-align: center; font-size: 30px; font-weight: bold; color: #1F3864; background: #F2F2F2; }
.op-doc .op-section-title { text-align: center; font-size: 20px; font-weight: bold; margin: 6px 0 12px; text-decoration: underline; }
.op-doc .op-sub-title { font-size: 16px; font-weight: bold; margin: 10px 0 8px; text-decoration: underline; }
.op-doc .op-profile { font-size: 16px; font-weight: bold; line-height: 2.2; padding-right: 30px; }
.op-doc .op-profile .op-label { display: inline-block; min-width: 170px; color: #1F3864; }
.op-doc table.op-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
.op-doc table.op-table th, .op-doc table.op-table td { border: 1px solid #000; padding: 4px 6px; vertical-align: middle; text-align: center; font-size: 12.5px; }
.op-doc table.op-table td.op-start, .op-doc table.op-table th.op-start { text-align: right; }
.op-doc .bg-e6 { background: #E6E6E6; font-weight: bold; }
.op-doc .bg-f3 { background: #F3F3F3; font-weight: bold; }
.op-doc .bg-cc { background: #CCFFCC; font-weight: bold; }
.op-doc .bg-d9 { background: #D9D9D9; font-weight: bold; }
.op-doc .bg-e7 { background: #E7E6E6; font-weight: bold; }
.op-doc .bg-ed { background: #EDF3DB; font-weight: bold; }
.op-doc .op-band { background: #DEEAF6; font-weight: bold; font-size: 14px; }
.op-doc ol.op-list { margin: 0; padding-right: 26px; font-size: 15px; line-height: 1.9; }
.op-doc ul.op-bullets { margin: 0; padding-right: 22px; text-align: right; font-size: 12.5px; line-height: 1.8; }
.op-doc .op-goals-title { font-size: 18px; font-weight: bold; margin: 6px 0; color: #1F3864; text-decoration: underline; }
.op-doc .op-vmv-head { background: #1F3864; color: #fff; font-size: 20px; font-weight: bold; text-align: center !important; padding: 8px !important; }
.op-doc .op-vmv-body { font-size: 18px; font-weight: bold; padding: 18px 20px !important; line-height: 2; }
.op-doc .op-axis-title { font-size: 18px; font-weight: bold; text-align: center; margin: 4px 0 10px; color: #1F3864; text-decoration: underline; }
.op-doc .op-goal-block { margin-bottom: 14px; page-break-inside: avoid; }
.op-doc .op-end { text-align: center; margin-top: 40px; }
.op-doc .op-end span { display: inline-block; padding: 12px 60px; border: 3px double #1F3864; border-radius: 14px; font-size: 26px; font-weight: bold; color: #1F3864; }
.op-doc .op-sign { margin-top: 30px; display: flex; justify-content: flex-end; }
.op-doc .op-sign div { text-align: center; font-weight: bold; font-size: 14px; min-width: 220px; line-height: 2; }
`;

const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const lines = (text) =>
  String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const orderedList = (text) => `<ol class="op-list">${lines(text).map((l) => `<li>${esc(l)}</li>`).join('')}</ol>`;
const bulletList = (text) => `<ul class="op-bullets">${lines(text).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
const total = (arr) => {
  const sum = sumValues(arr);
  return sum ? String(sum) : '';
};

function headerHtml(plan, logoUrl) {
  const s = plan.schoolInfo || {};
  return `
    <div class="op-header">
      <div class="op-header-side op-header-right">
        المملكة العربية السعودية<br/>
        وزارة التعليم<br/>
        ${esc(s.regionName)}
      </div>
      <div class="op-header-logo">${logoUrl ? `<img src="${esc(logoUrl)}" alt="وزارة التعليم" />` : ''}</div>
      <div class="op-header-side op-header-left">${esc(s.headerSchoolNames || s.schoolName)}</div>
    </div>`;
}

function coverPage(plan) {
  const s = plan.schoolInfo || {};
  const row = (label, value) => `<div><span class="op-label">${label}</span> ${esc(value || '')}</div>`;
  return `
    <div class="op-title-box">${esc(plan.title)}</div>
    <div class="op-profile">
      <div style="font-size:19px;text-decoration:underline;margin-bottom:4px;">نبذة عن المدرسة :</div>
      ${row('الاسم :', s.schoolName)}
      ${row('سنة التأسيس :', s.foundedYear)}
      ${row('موقعهـــــــا :', s.location)}
      ${row('نوع المبنـــى :', s.buildingType)}
      ${row('رقم المدرسة بالوزارة :', s.ministryNumber)}
      <div>
        <span class="op-label">عدد طلاب المدرسة :</span> ${esc(s.studentsCount)}
        &nbsp;&nbsp;&nbsp; <span class="op-label" style="min-width:auto;">عدد فصولهـــــا :</span> ${esc(s.classesCount)}
        &nbsp;&nbsp;&nbsp; <span class="op-label" style="min-width:auto;">عدد المعلمين :</span> ${esc(s.teachersCount)}
      </div>
      <div style="margin-top:6px;">* بعد المدرسة عن :</div>
      <div>
        <span class="op-label">إدارة التعليم :</span> ${esc(s.distanceToOffice)}
        &nbsp;&nbsp;&nbsp; <span class="op-label" style="min-width:auto;">مدرسة :</span> ${esc(s.nearestSchool)}
      </div>
    </div>`;
}

function generalDataPage(plan) {
  const g = plan.generalData || {};
  const grades = g.grades || [];
  const se = g.specialEd || {};
  const seRow = (key) => (se[key] || ['', '', '']).slice(0, 3);
  const comp = g.complementary || [];
  const compCell = (i) => comp[i] || { specialty: '', schoolName: '', days: '' };
  const staff = g.staffCounts || {};
  const teacherFields = STAFF_COUNT_FIELDS.filter((f) => f.teacher);
  const otherBefore = STAFF_COUNT_FIELDS.filter((f) => !f.teacher).slice(0, 2);
  const otherAfter = STAFF_COUNT_FIELDS.filter((f) => !f.teacher).slice(2);
  const specialties = g.specialties || [];

  const schoolsRows = (g.schools || [])
    .map(
      (r) => `<tr>
        <td>${esc(r.name)}</td><td>${esc(r.stage)}</td><td>${esc(r.founded)}</td><td>${esc(r.buildingType)}</td>
        <td>${esc(r.phone)}</td><td>${esc(r.status)}</td><td>${esc(r.sharedWith)}</td>
      </tr>`
    )
    .join('');

  const leadershipRows = (g.leadership || [])
    .map((r) => {
      const sum = total([r.yTeacher, r.yVice, r.yPrincipal, r.yOther]);
      return `<tr>
        <td class="bg-cc">${esc(r.role)}</td><td>${esc(r.name)}</td><td>${esc(r.qualification)}</td><td>${esc(r.mobile)}</td>
        <td>${esc(r.yTeacher)}</td><td>${esc(r.yVice)}</td><td>${esc(r.yPrincipal)}</td><td>${esc(r.yOther)}</td><td>${sum}</td>
        <td>${esc(r.startDate)}</td><td>${esc(r.yInSchool)}</td><td>${esc(r.courseDate)}</td>
      </tr>`;
    })
    .join('');

  const classRow = (label, key, idx) => {
    const values = grades.map((gr) => gr[key]);
    const seVals = seRow(key);
    const c = compCell(idx);
    return `<tr>
      <td class="bg-cc">${label}</td>
      ${values.map((v) => `<td class="bg-f3" style="font-weight:normal;">${esc(v)}</td>`).join('')}
      <td><b>${total(values)}</b></td>
      ${seVals.map((v) => `<td>${esc(v)}</td>`).join('')}
      <td>${total(seVals) || esc(seVals.some((v) => v) ? '' : '--')}</td>
      <td>${esc(c.specialty)}</td><td>${esc(c.schoolName)}</td><td>${esc(c.days)}</td>
    </tr>`;
  };

  const specialtyTotal = total(specialties.map((s) => s.count));

  return `
    <div class="op-section-title">بيــــــــــــانات عامـــــــــــــــة عن مدرســـــــــــــــــة</div>

    <table class="op-table">
      <tr class="bg-e6">
        <td>اسم المدرسة</td><td>المرحلة</td><td>تاريخ التأسيس</td><td>نوع المبني</td><td>رقم الهاتف</td><td>الحالة</td><td>اسم المدرسة في حالة الاشتراك</td>
      </tr>
      ${schoolsRows}
    </table>

    <table class="op-table">
      <tr class="bg-f3">
        <td rowspan="2">طبيعة العمل</td><td rowspan="2">الاسم ( رباعياً )</td><td rowspan="2">آخر مؤهل وتاريخه</td><td rowspan="2">رقم الجوال</td>
        <td colspan="5">عدد سنوات الخدمة</td>
        <td rowspan="2">تاريخ المباشرة بالمدرسة</td><td rowspan="2">عدد سنوات الخدمة في المدرسة ( مدير / وكيل )</td><td rowspan="2">تاريخ الحصول على دورة مديري المدارس</td>
      </tr>
      <tr class="bg-cc"><td>معلم</td><td>وكيل</td><td>مدير</td><td>أخرى</td><td>المجموع</td></tr>
      ${leadershipRows}
    </table>

    <table class="op-table">
      <tr><td class="op-band" colspan="${grades.length + 9}">بيانات عن الفصول والطلاب</td></tr>
      <tr>
        <td class="bg-cc" rowspan="2">الصف</td>
        ${grades.map((gr) => `<td class="bg-f3" rowspan="2">${esc(gr.label)}</td>`).join('')}
        <td class="bg-f3" rowspan="2">المجموع</td>
        <td class="bg-f3" colspan="4">الصفوف الملحقة بالمدرسة ( التربية الخاصة )</td>
        <td class="bg-f3" colspan="3">المعلمين المكملين بالمدرسة</td>
      </tr>
      <tr>
        ${SPECIAL_ED_LEVELS.map((l) => `<td class="bg-cc">${l}</td>`).join('')}<td class="bg-cc">المجموع</td>
        <td class="bg-f3">التخصص</td><td class="bg-f3">اسم المدرسة</td><td class="bg-f3">أيام التكميل بالمدرسة</td>
      </tr>
      ${classRow('عدد الفصول', 'classes', 0)}
      ${classRow('عدد الطلاب السعوديين', 'saudi', 1)}
      ${classRow('عدد الطلاب غير السعوديين', 'nonSaudi', 2)}
    </table>

    <table class="op-table">
      <tr><td class="op-band" colspan="${specialties.length + 1}">بيان بأعداد معلمي المدرسة حسب التخصص</td></tr>
      <tr class="bg-f3">${specialties.map((s) => `<td>${esc(s.label)}</td>`).join('')}<td>المجموع</td></tr>
      <tr>${specialties.map((s) => `<td>${esc(s.count)}</td>`).join('')}<td><b>${specialtyTotal}</b></td></tr>
    </table>

    <table class="op-table">
      <tr><td class="op-band" colspan="${STAFF_COUNT_FIELDS.length}">بيان بأعداد شاغلي الوظائف الفنية والإدارية ( العاملين بالمدرسة )</td></tr>
      <tr class="bg-f3">
        ${otherBefore.map((f) => `<td rowspan="2">${f.label}</td>`).join('')}
        <td colspan="${teacherFields.length}">معلم ( على ملاك المدرسة )</td>
        ${otherAfter.map((f) => `<td rowspan="2">${f.label}</td>`).join('')}
      </tr>
      <tr>${teacherFields.map((f) => `<td style="font-size:11px;">${f.label}</td>`).join('')}</tr>
      <tr>
        ${otherBefore.map((f) => `<td>${esc(staff[f.key])}</td>`).join('')}
        ${teacherFields.map((f) => `<td>${esc(staff[f.key])}</td>`).join('')}
        ${otherAfter.map((f) => `<td>${esc(staff[f.key])}</td>`).join('')}
      </tr>
    </table>`;
}

function peopleTable(title, list) {
  const rows = (list || [])
    .map(
      (p, i) => `<tr>
        <td>${i + 1}</td><td class="op-start">${esc(p.name)}</td><td>${esc(p.civilId)}</td><td>${esc(p.jobTitle)}</td>
        <td>${esc(p.currentWork)}</td><td>${esc(p.specialty)}</td><td>${esc(p.qualificationDate)}</td><td>${esc(p.license)}</td>
      </tr>`
    )
    .join('');
  return `
    <div class="op-sub-title">${title}</div>
    <table class="op-table">
      <tr class="bg-e6">
        <td style="width:4%;">م</td><td>الاسم</td><td>السجل المدني</td><td>الوظيفة</td><td>العمل الحالي بالمدرسة</td><td>التخصص</td><td>تاريخ المؤهل</td><td>الرخصة المهنية</td>
      </tr>
      ${rows}
    </table>`;
}

function stageGoalsPage(plan) {
  const idn = plan.identity || {};
  const parts = [];
  if (lines(idn.primaryGoals).length) {
    parts.push(`<div class="op-goals-title">أهداف التعليم في المرحلة الابتدائية:</div>${orderedList(idn.primaryGoals)}`);
  }
  if (lines(idn.intermediateGoals).length) {
    parts.push(`<div class="op-goals-title" style="margin-top:14px;">أهداف التعليم في المرحلة المتوسطة :</div>${orderedList(idn.intermediateGoals)}`);
  }
  return parts.join('');
}

function visionPage(plan) {
  const idn = plan.identity || {};
  const box = (title, body) => `
    <table class="op-table" style="width:85%;margin:0 auto 22px;">
      <tr><td class="op-vmv-head">${title}</td></tr>
      <tr><td class="op-vmv-body">${esc(body)}</td></tr>
    </table>`;
  return `
    <div class="op-section-title">الرؤية . . والرسالة</div>
    ${box('الرؤية', idn.vision)}
    ${box('الرسالة', idn.mission)}
    ${box('القيم', idn.values)}`;
}

function committeePage(plan) {
  const idn = plan.identity || {};
  const rows = (plan.committee || [])
    .map(
      (m, i) => `<tr><td>${i + 1}</td><td class="op-start">${esc(m.name)}</td><td>${esc(m.currentJob)}</td><td>${esc(m.committeeRole)}</td></tr>`
    )
    .join('');
  return `
    <div class="op-section-title">فريق إعداد الخطة ( لجنة التميز )</div>
    <table class="op-table" style="width:85%;margin:0 auto 16px;">
      <tr class="bg-e7"><td style="width:6%;">م</td><td>الاسم</td><td>الوظيفة الحالية</td><td>العمل باللجنة</td></tr>
      ${rows}
    </table>
    <div style="display:flex;gap:24px;">
      <div style="flex:1;">
        <div class="op-goals-title">مصادر الخطة :</div>
        ${orderedList(idn.sources)}
      </div>
      <div style="flex:1;">
        <div class="op-goals-title">مجالات الخطة</div>
        ${orderedList(idn.domains)}
      </div>
    </div>`;
}

function swotPage(plan) {
  const sw = plan.swot || {};
  return `
    <div class="op-section-title">تحليل واقع المدرسة</div>
    <table class="op-table">
      <tr class="bg-d9">
        <td style="width:9%;">نقــــاط القــــوة</td><td style="width:41%;">البيان</td>
        <td style="width:9%;">الفــــــــرص</td><td style="width:41%;">البيان</td>
      </tr>
      <tr>
        <td class="bg-d9"></td><td class="op-start" style="vertical-align:top;">${bulletList(sw.strengths)}</td>
        <td class="bg-d9"></td><td class="op-start" style="vertical-align:top;">${bulletList(sw.opportunities)}</td>
      </tr>
      <tr>
        <td class="bg-d9">نقـاط الضعف</td><td class="op-start" style="vertical-align:top;">${bulletList(sw.weaknesses)}</td>
        <td class="bg-d9">التهديدات</td><td class="op-start" style="vertical-align:top;">${bulletList(sw.threats)}</td>
      </tr>
    </table>`;
}

function goalBlock(axis, goal) {
  const programs = (goal.programs || [])
    .map((p, i) => {
      const dates = p.mergeDates
        ? `<td colspan="2">${esc(p.dateFrom)}</td>`
        : `<td>${esc(p.dateFrom)}</td><td>${esc(p.dateTo)}</td>`;
      return `<tr>
        <td class="bg-ed">${i + 1}</td><td>${esc(p.name)}</td><td>${esc(p.beneficiaries)}</td>${dates}
        <td>${esc(p.location)}</td><td>${esc(p.cost)}</td><td>${esc(p.mainExecutor)}</td><td>${esc(p.supportExecutor)}</td>
      </tr>`;
    })
    .join('');

  return `
    <div class="op-goal-block">
      <table class="op-table" style="margin-bottom:6px;">
        <tr><td class="bg-ed" style="width:14%;">المجال</td><td class="op-start" colspan="5">${esc(axis.title)}</td></tr>
        <tr><td class="bg-ed">الهدف العام</td><td class="op-start" colspan="5">${esc(goal.generalGoal)}</td></tr>
        <tr><td class="bg-ed">الهدف التشغيلي</td><td class="op-start" colspan="5">${esc(goal.operationalGoal)}</td></tr>
        <tr>
          <td class="bg-ed">المؤشر</td><td class="op-start">${esc(goal.indicator)}</td>
          <td class="bg-ed" style="width:10%;">المستهدف</td><td style="width:9%;">${esc(goal.target)}</td>
          <td class="bg-ed" style="width:10%;">خط الأساس</td><td style="width:9%;">${esc(goal.baseline)}</td>
        </tr>
      </table>
      <table class="op-table">
        <tr class="bg-ed">
          <td rowspan="2" style="width:4%;">م</td><td rowspan="2">البرنامج</td><td rowspan="2">المستهدفون</td>
          <td colspan="2">تاريخ التنفيذ</td><td rowspan="2">مكان التنفيذ</td><td rowspan="2">التكلفة</td><td colspan="2">جهات التنفيذ</td>
        </tr>
        <tr class="bg-d9"><td>من</td><td>إلى</td><td>الرئيسية</td><td>المساندة</td></tr>
        ${programs}
      </table>
    </div>`;
}

function axisPage(axis, goals) {
  return `
    <div class="op-axis-title">المحور الرئيسي : ${esc(axis.title)}</div>
    ${goals.map((g) => goalBlock(axis, g)).join('')}`;
}

function closingHtml(plan) {
  const s = plan.schoolInfo || {};
  return `
    <div class="op-end"><span>تم بحمد الله</span></div>
    <div class="op-sign"><div>مدير المدرسة<br/>${esc(s.principalName || '........................')}<br/>التوقيع : ....................</div></div>`;
}

/**
 * Returns an ordered list of pages: [{ key, html }]. Each page html
 * already contains the official header.
 */
export function buildPlanPages(plan, logoUrl) {
  const header = headerHtml(plan, logoUrl);
  const pages = [
    { key: 'cover', body: coverPage(plan) },
    { key: 'general', body: generalDataPage(plan) },
    { key: 'admin', body: peopleTable('بيانات شاغلي الوظائف الإدارية بالمدرسة:', plan.adminStaff) },
    { key: 'teachers', body: peopleTable('بيانات معلمي المدرسة:', plan.teachers) },
    { key: 'stage-goals', body: stageGoalsPage(plan) },
    { key: 'vision', body: visionPage(plan) },
    { key: 'committee', body: committeePage(plan) },
    { key: 'swot', body: swotPage(plan) },
  ];

  const axes = OPERATIONAL_AXES.map((axis) => ({
    axis,
    goals: (plan.goals || []).filter((g) => g.axisKey === axis.key),
  })).filter((a) => a.goals.length > 0);

  axes.forEach(({ axis, goals }) => pages.push({ key: `axis-${axis.key}`, body: axisPage(axis, goals) }));

  if (pages.length) {
    pages[pages.length - 1].body += closingHtml(plan);
  }

  return pages.map((p) => ({ key: p.key, html: `${header}${p.body}` }));
}

export function defaultLogoUrl() {
  if (typeof window === 'undefined') return '/images/moe-logo.jpeg';
  return `${window.location.origin}/images/moe-logo.jpeg`;
}
