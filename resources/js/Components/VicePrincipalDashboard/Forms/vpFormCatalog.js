import { BUDGET_CUSTODY_SCHEMAS, BUILDING_MAINTENANCE_SCHEMAS, SAFETY_EMERGENCY_SCHEMAS, CANTEEN_SCHEMAS } from '../../PrincipalDashboard/FinanceFacilities/financeFacilitiesSchemas';
import { PERFORMANCE_VISITS_SCHEMAS, TRAINING_PLC_SCHEMAS, STAFF_AFFAIRS_SCHEMAS } from '../../PrincipalDashboard/HumanResources/humanResourcesSchemas';
import { MEETINGS_QUALITY_SCHEMAS } from '../../PrincipalDashboard/PlanningGovernance/MeetingsQuality/meetingsQualitySchemas';
import { ACTIVITIES_SCHEMAS, COMMUNITY_PARTNERSHIP_SCHEMAS } from '../../PrincipalDashboard/StudentAffairs/activitiesPartnershipSchemas';
import { BEHAVIOR_ATTENDANCE_SCHEMAS, GUIDANCE_CARE_SCHEMAS } from '../../PrincipalDashboard/StudentAffairs/behaviorGuidanceSchemas';
import { TIMETABLE_WAITING_SCHEMAS, CURRICULUM_RESOURCES_SCHEMAS, ACHIEVEMENT_EXAMS_SCHEMAS } from '../../PrincipalDashboard/TeachingLearning/teachingLearningSchemas';

// كل نماذج المدير نفسها تُعاد هنا بدون نسخ، والكتالوج يحدد فقط أي نماذج تظهر في كل صفحة من قائمة الوكيل.
export const ALL_SCHEMAS = [
  ...BUDGET_CUSTODY_SCHEMAS,
  ...BUILDING_MAINTENANCE_SCHEMAS,
  ...SAFETY_EMERGENCY_SCHEMAS,
  ...CANTEEN_SCHEMAS,
  ...PERFORMANCE_VISITS_SCHEMAS,
  ...TRAINING_PLC_SCHEMAS,
  ...STAFF_AFFAIRS_SCHEMAS,
  ...MEETINGS_QUALITY_SCHEMAS,
  ...ACTIVITIES_SCHEMAS,
  ...COMMUNITY_PARTNERSHIP_SCHEMAS,
  ...BEHAVIOR_ATTENDANCE_SCHEMAS,
  ...GUIDANCE_CARE_SCHEMAS,
  ...TIMETABLE_WAITING_SCHEMAS,
  ...CURRICULUM_RESOURCES_SCHEMAS,
  ...ACHIEVEMENT_EXAMS_SCHEMAS,
];

export const PAGES = {
  'educational.classroom-follow-up': {
    title: "المتابعة الصفية والمناوبة",
    description: "سجل توزيع حصص الانتظار، المناوبة والإشراف اليومي، الزيارات الصفية وتبادل الزيارات، متابعة السجلات في منصة مدرستي، الاحتياج التدريبي، وترشيح اللجان.",
    icon: 'co_present',
    formKeys: ["form_38_weekly_waiting_schedule", "form_02_classroom_visit", "form_51_supervisors_visits", "form_57_coordinator_supervisor_visit", "form_58_admin_supervisor_visit", "form_42_field_followup_plan", "form_47_professional_dev_plc"],
  },
  'educational.exams-control': {
    title: "الاختبارات والكنترول",
    description: "مهام لجان الاختبارات الفرعية، محضر فتح مظاريف الأسئلة، الغياب في الاختبارات، تسليم أوراق الإجابة، بيان الكنترول، تعديل درجة طالب، وتحديد المستوى.",
    icon: 'analytics',
    formKeys: ["form_26_exams_control_committee", "form_35_exam_results_analysis", "form_07_learning_outcomes"],
  },
  'school-affairs.attendance-discipline': {
    title: "الدوام والمساءلات الإدارية",
    description: "سجل الدوام الرسمي للمنسوبين، التنبيه الخطي، المساءلة وطلب الإفادة، محضر الامتناع عن التوقيع، إشعار الاستدعاء، ومحضر تسليم المهام بين الوكلاء.",
    icon: 'badge',
    formKeys: ["form_21_daily_duty_books", "form_33_daily_supervision_log", "form_37_confidential_accountability", "form_54_commencement_clearance", "form_34_staffing_deficit_surplus", "form_41_official_letter_draft"],
  },
  'school-affairs.custody-facilities': {
    title: "العُهد والمبنى والمرافق",
    description: "إقرار استلام وجرد العُهد والأجهزة والمفاتيح والكتب المدرسية، طلب الصيانة وفحص الجاهزية التشغيلية، والرفع لإدارة التعليم بعد استيفاء الإجراءات.",
    icon: 'inventory_2',
    formKeys: ["form_22_custody_handover", "form_50_annual_inventory", "form_55_warehouse_needs_returns", "form_48_preventive_maintenance", "form_52_school_readiness_report", "form_18_school_fund_budget"],
  },
  'student-affairs.behavior-attendance': {
    title: "السلوك والمواظبة والاستئذان",
    description: "تنبيه وإشعار ولي الأمر، تحويل الطالب للموجه الطلابي أو لجنة التوجيه، إذن الانصراف أثناء الدوام، وحصر معلومات الطالب للتوجيه الطلابي.",
    icon: 'gavel',
    formKeys: ["form_04_behavior_attendance", "form_31_violations_discipline", "form_44_early_dismissal_log", "form_45_daily_absence_tardiness", "form_32_guidance_protection", "form_05_case_study_intervention"],
  },
  'student-affairs.excellence-clubs': {
    title: "التميز والأندية والمسابقات",
    description: "رصد الحالات الإيجابية والتميز الفوري، موافقات الرحلات والأنشطة، الأندية الطلابية وسجل الساعات التطوعية، وترشيح الموهوبين للمسابقات والأولمبياد.",
    icon: 'celebration',
    formKeys: ["form_49_awards_excellence", "form_36_volunteering_initiatives", "form_29_extracurricular_trips", "form_06_activity_plan_eval", "form_08_gifted_enrichment", "form_43_morning_broadcast_events"],
  },
  'plans.school-improvement': {
    title: "الخطط المدرسية والتحسين",
    description: "متابعة الخطة التشغيلية وتوزيع المقررات، خطة تحسين الأداء والانضباط ونواتج التعلم والتقويم الذاتي، وخطة الأمن والسلامة والإخلاء والشراكة.",
    icon: 'policy',
    formKeys: ["form_24_operational_plan_matrix", "form_17_self_evaluation_indicators", "form_23_swot_analysis", "form_03_operational_readiness", "form_19_safety_evacuation", "form_20_community_partnership"],
  },
  'plans.circulars-programs': {
    title: "التعاميم والبرامج النوعية",
    description: "إدارة التعاميم الداخلية والمنصات الوزارية (نور، مدرستي، فارس)، وتوثيق البرامج التشغيلية والنوعية وتقييم أثرها بعد ثلاثين يوماً.",
    icon: 'campaign',
    formKeys: ["form_15_correspondence_log", "form_16_council_meeting_minutes", "form_40_guidance_meeting_minutes", "form_30_noor_madrasati_data", "form_53_nafis_discipline_report"],
  },
};

export function schemasForKeys(keys) {
  return keys.map((key) => ALL_SCHEMAS.find((schema) => schema.key === key)).filter(Boolean);
}
